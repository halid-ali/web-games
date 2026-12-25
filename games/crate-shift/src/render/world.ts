import {
  AdditiveBlending,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshDepthMaterial,
  MeshStandardMaterial,
  NormalBlending,
  PlaneGeometry,
  Sprite,
  Vector2,
  type BufferGeometry,
  type SpriteMaterial,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import { INTRO_MS } from '../timing.ts';
import type { StyleId } from '../styles.ts';
import { CAMP, type Theme } from '../theme.ts';
import type { Builder, Surfaces } from './builder.ts';
import { wallLamps } from './lanterns.ts';
import { lowPoly } from './low-poly.ts';
import type { Plan } from './plan.ts';
import { Sculpture } from './sculpture.ts';
import { LAMP_SHINE, shineMaterial, spot } from './spot.ts';
import { voxel } from './voxel.ts';

const BUILDERS: Readonly<Record<StyleId, Builder>> = { lowPoly, voxel };

export function builderFor(style: StyleId): Builder {
  return BUILDERS[style];
}

export function surfaces(): Surfaces {
  return { matte: new Sculpture(), glow: new Sculpture(), ice: new Sculpture() };
}

/** The ground lifts and lights up in a ring that runs out from one point. */
export interface Wave {
  readonly center: { value: Vector2 };
  /** How far the ring has come, in cells. Far below zero means no wave. */
  readonly radius: { value: number };
  readonly color: { value: Color };
}

/** The shine around a goal lies above the highest bump of the rough floor. */
export const HALO_HEIGHT = 0.03;

const NO_WAVE = -100;
/** Seconds until the next cell starts, per cell of distance, and for one cell to arrive. */
const CELL_DELAY = 0.045;
const CELL_TIME = 0.34;
const ARRIVED = 1000;

/** Everything of a level that stays in place, plus the shared looks of the crates. */
export class World {
  readonly root = new Group();
  readonly wave: Wave = {
    center: { value: new Vector2() },
    radius: { value: NO_WAVE },
    color: { value: new Color() },
  };
  /** The level puts itself together cell by cell, starting around the worker. */
  private readonly intro = {
    center: { value: new Vector2() },
    /** Seconds since the start; far above zero when everything is in place. */
    time: { value: ARRIVED },
  };
  readonly solid = new MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 0.88,
  });
  readonly crateShapes: { readonly plain: BufferGeometry; readonly done: BufferGeometry };
  private readonly ground = new MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 0.92,
  });
  private readonly frozen = new MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 0.28,
  });
  private readonly glowing = new MeshBasicMaterial({ vertexColors: true });
  private readonly shade = new MeshDepthMaterial();
  private readonly haloStrength: number;
  private readonly halo: MeshBasicMaterial;
  /** The shine around lamps on the walls. */
  private readonly lampShine: SpriteMaterial;
  private readonly shapes: BufferGeometry[] = [];

  constructor(
    plan: Plan,
    readonly theme: Theme,
    readonly style: StyleId,
  ) {
    const builder = builderFor(style);
    this.wave.color.value.set(theme.board.goal);
    for (const material of [this.ground, this.frozen]) {
      material.onBeforeCompile = (shader) => {
        this.addWave(shader);
        this.addIntro(shader);
      };
    }
    this.glowing.onBeforeCompile = (shader) => this.addIntro(shader);
    this.shade.onBeforeCompile = (shader) => this.addIntro(shader);

    const out = surfaces();
    builder.ground(plan, theme, out);
    const ground = this.mesh(out.matte.build(), this.ground);
    const glow = this.mesh(out.glow.build(), this.glowing);
    glow.castShadow = false;
    const ice = this.mesh(out.ice.build(), this.frozen);
    ice.castShadow = false;
    ice.visible = plan.ice.size > 0;
    // Shadows are drawn from their own picture, which has to move along.
    ground.customDepthMaterial = this.shade;
    this.root.add(ground, glow, ice, ...lights(theme, Math.max(plan.width, plan.height)));

    // Goals shine onto the floor around them.
    const dark = theme.colorScheme === 'dark';
    this.haloStrength = dark ? 0.55 : 0.4;
    this.halo = new MeshBasicMaterial({
      map: spot(),
      color: theme.board.goal,
      transparent: true,
      opacity: this.haloStrength,
      depthWrite: false,
      blending: dark ? AdditiveBlending : NormalBlending,
    });
    const light = new PlaneGeometry(1.7, 1.7).rotateX(-Math.PI / 2);
    this.shapes.push(light);
    for (const { x, z, index } of plan.goals) {
      // It would brighten the ice until the mark itself disappears in it.
      if (plan.ice.has(index)) continue;
      const halo = new Mesh(light, this.halo);
      halo.position.set(x, HALO_HEIGHT, z);
      this.root.add(halo);
    }

    this.lampShine = shineMaterial(this.halo.map!, CAMP.light);
    for (const { x, y, z, shine: size } of wallLamps(plan, theme, style)) {
      const shine = new Sprite(this.lampShine);
      shine.position.set(x, y, z);
      shine.scale.setScalar(size);
      this.root.add(shine);
    }

    const crate = (done: boolean) => {
      const shape = new Sculpture();
      builder.crate(theme, done, shape);
      const geometry = shape.build();
      this.shapes.push(geometry);
      return geometry;
    };
    this.crateShapes = { plain: crate(false), done: crate(true) };
  }

  startIntro(x: number, z: number): void {
    this.intro.center.value.set(x, z);
    this.intro.time.value = 0;
    this.shineBy(0);
  }

  /** When the cell at this distance has arrived, in milliseconds. */
  static introDelay(distance: number): number {
    return (distance * CELL_DELAY + CELL_TIME * 0.8) * 1000;
  }

  /** Returns false once everything is in place. */
  moveIntro(ms: number): boolean {
    const { time } = this.intro;
    if (time.value >= ARRIVED) return false;
    time.value += ms / 1000;
    this.shineBy(Math.min(1, Math.max(0, time.value * 2 - 0.8)));
    if (time.value * 1000 > INTRO_MS) this.endIntro();
    return true;
  }

  endIntro(): void {
    this.intro.time.value = ARRIVED;
    this.shineBy(1);
  }

  /** Goals and lamps light up when their stones have arrived. */
  private shineBy(part: number): void {
    this.halo.opacity = this.haloStrength * part;
    this.lampShine.opacity = LAMP_SHINE * part;
  }

  startWave(x: number, z: number): void {
    this.wave.center.value.set(x, z);
    this.wave.radius.value = 0;
  }

  /** Moves the ring on; stops by itself behind the edge of the largest board. */
  moveWave(ms: number): boolean {
    const { radius } = this.wave;
    if (radius.value === NO_WAVE) return false;
    radius.value += ms / 75;
    if (radius.value > 22) radius.value = NO_WAVE;
    return true;
  }

  dispose(): void {
    for (const shape of this.shapes) shape.dispose();
    this.ground.dispose();
    this.glowing.dispose();
    this.frozen.dispose();
    this.halo.map?.dispose();
    this.halo.dispose();
    this.lampShine.dispose();
    this.solid.dispose();
    this.shade.dispose();
    this.root.traverse((o) => {
      if (o instanceof DirectionalLight) o.dispose();
    });
  }

  private mesh(geometry: BufferGeometry, material: MeshStandardMaterial | MeshBasicMaterial): Mesh {
    this.shapes.push(geometry);
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  /** Done on the graphics chip: the ground is one big mesh, so its parts cannot be moved. */
  private addWave(shader: WebGLProgramParametersWithUniforms): void {
    Object.assign(shader.uniforms, {
      waveCenter: this.wave.center,
      waveRadius: this.wave.radius,
      waveColor: this.wave.color,
    });
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform vec2 waveCenter;\nuniform float waveRadius;\nvarying float vWave;',
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
          float waveGap = distance(position.xz, waveCenter) - waveRadius;
          vWave = exp(-waveGap * waveGap * 0.9);
          transformed.y += vWave * 0.16 * step(-0.3, position.y);`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform vec3 waveColor;\nvarying float vWave;',
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance += waveColor * vWave * 0.55;',
      );
  }

  /** Each cell grows out of a point below the board and settles in its place. */
  private addIntro(shader: WebGLProgramParametersWithUniforms): void {
    Object.assign(shader.uniforms, {
      introCenter: this.intro.center,
      introTime: this.intro.time,
    });
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec2 cell;\nuniform vec2 introCenter;\nuniform float introTime;',
      )
      .replace(
        '#include <project_vertex>',
        `float introPart = clamp((introTime - distance(cell, introCenter) * ${CELL_DELAY}) / ${CELL_TIME}, 0.0, 1.0);
        // Overshoots a little before it settles.
        float introBack = introPart - 1.0;
        float introEase = 1.0 + 2.4 * introBack * introBack * introBack + 1.4 * introBack * introBack;
        transformed = mix(vec3(cell.x, -2.6, cell.y), transformed, introEase);
        #include <project_vertex>`,
      );
  }
}

export function lights({ scene }: Theme, size: number): (HemisphereLight | DirectionalLight)[] {
  const sky = new HemisphereLight(scene.skyLight, scene.groundLight, scene.skyPower);
  const key = new DirectionalLight(scene.keyLight, scene.keyPower);
  // From the left and a little from the front, so the sides facing the player are lit.
  key.position.set(-size * 0.62, size * 0.95, size * 0.26);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 1.6;
  key.shadow.bias = -0.0006;
  // High enough that recessed boards are not dotted with shadows of their own.
  key.shadow.normalBias = 0.05;
  const half = size * 0.8;
  Object.assign(key.shadow.camera, {
    left: -half,
    right: half,
    top: half,
    bottom: -half,
    near: 0.5,
    far: size * 3,
  });
  return [sky, key];
}
