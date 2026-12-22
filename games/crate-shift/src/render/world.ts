import {
  AdditiveBlending,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NormalBlending,
  PlaneGeometry,
  Vector2,
  type BufferGeometry,
} from 'three';
import type { StyleId } from '../styles.ts';
import type { Theme } from '../theme.ts';
import type { Builder, Surfaces } from './builder.ts';
import { lowPoly } from './low-poly.ts';
import type { Plan } from './plan.ts';
import { Sculpture } from './sculpture.ts';
import { spot } from './spot.ts';
import { voxel } from './voxel.ts';

const BUILDERS: Readonly<Record<StyleId, Builder>> = { lowPoly, voxel };

export function builderFor(style: StyleId): Builder {
  return BUILDERS[style];
}

export function surfaces(): Surfaces {
  return { matte: new Sculpture(), glow: new Sculpture() };
}

/** The ground lifts and lights up in a ring that runs out from one point. */
export interface Wave {
  readonly center: { value: Vector2 };
  /** How far the ring has come, in cells. Far below zero means no wave. */
  readonly radius: { value: number };
  readonly color: { value: Color };
}

const NO_WAVE = -100;

/** Everything of a level that stays in place, plus the shared looks of the crates. */
export class World {
  readonly root = new Group();
  readonly wave: Wave = {
    center: { value: new Vector2() },
    radius: { value: NO_WAVE },
    color: { value: new Color() },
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
  private readonly glowing = new MeshBasicMaterial({ vertexColors: true });
  private readonly halo: MeshBasicMaterial;
  private readonly shapes: BufferGeometry[] = [];

  constructor(
    plan: Plan,
    readonly theme: Theme,
    readonly style: StyleId,
  ) {
    const builder = builderFor(style);
    this.wave.color.value.set(theme.board.goal);
    this.addWave(this.ground);

    const out = surfaces();
    builder.ground(plan, theme, out);
    const ground = this.mesh(out.matte.build(), this.ground);
    const glow = this.mesh(out.glow.build(), this.glowing);
    glow.castShadow = false;
    this.root.add(ground, glow, ...lights(theme, Math.max(plan.width, plan.height)));

    // Goals shine onto the floor around them.
    const dark = theme.colorScheme === 'dark';
    this.halo = new MeshBasicMaterial({
      map: spot(),
      color: theme.board.goal,
      transparent: true,
      opacity: dark ? 0.55 : 0.4,
      depthWrite: false,
      blending: dark ? AdditiveBlending : NormalBlending,
    });
    const light = new PlaneGeometry(1.7, 1.7).rotateX(-Math.PI / 2);
    this.shapes.push(light);
    for (const { x, z } of plan.goals) {
      const halo = new Mesh(light, this.halo);
      halo.position.set(x, 0.02, z - 0.04);
      this.root.add(halo);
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
    this.halo.map?.dispose();
    this.halo.dispose();
    this.solid.dispose();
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
  private addWave(material: MeshStandardMaterial): void {
    material.onBeforeCompile = (shader) => {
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
    };
  }
}

export function lights({ scene }: Theme, size: number): (HemisphereLight | DirectionalLight)[] {
  const sky = new HemisphereLight(scene.skyLight, scene.groundLight, scene.skyPower);
  const key = new DirectionalLight(scene.keyLight, scene.keyPower);
  // From the left and a little from the front, so the sides facing the player are lit.
  key.position.set(-size * 0.62, size * 0.95, size * 0.26);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 2.5;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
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
