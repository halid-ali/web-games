import {
  BoxGeometry,
  Color,
  DirectionalLight,
  HalfFloatType,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector4,
  WebGLRenderTarget,
  type Group,
  type PerspectiveCamera,
  type Texture,
  type WebGLRenderer,
} from 'three';
import type { StyleId } from '../../styles.ts';
import { DRAWING, type PlaceId, type Theme } from '../../theme.ts';
import type { Plan } from '../plan.ts';
import { lights } from '../world.ts';
import { Land } from './land.ts';
import { BLUR, PASTEL, SHEET } from './pastel.ts';

/** How high the board floats above the ground, in cells. */
const LIFT = 19;
/** How much darker than drawn the picture is, from 0 to 1. The board has to stand out. */
const DARKNESS = 0.65;
/** How far the drawing steps back, besides that: less color, more haze, darker edges. */
const CALM = { gray: 0.2, haze: 0.26, edge: { dark: 0.42, light: 0.08 } } as const;
const WHITE = { dark: 0.13, light: 0.34 } as const;
/** Blur before drawing and of the strokes themselves, in dots of the drawing. */
const [SOFT, SOFTER] = [3.4, 1.5];
/** The drawing is this many dots high, whatever the screen has. */
const DOTS = 900;
/** Sharper than this no stroke needs to be. */
const MOST_PIXELS = 1800;

const sheetTarget = (samples = 0) =>
  new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: samples > 0, samples });

/** Goes on ever slower and never further than `most`. */
const slowing = (way: number, most: number) => most * (1 - Math.exp(-way / most));

/**
 * The place around the board as a still picture. It is taken with the camera of the board, so
 * both fit together, and then drawn again in chalk. This happens once: afterwards only the
 * board has to be drawn. It always shows the front. While the player turns the board, the place
 * stands still and only the shadow of the board turns, so new pictures are taken for that.
 */
export class Picture {
  private readonly land: Land;
  private readonly scene = new Scene();
  private readonly raw = sheetTarget(4);
  private readonly half = sheetTarget();
  private readonly soft = sheetTarget();
  private readonly drawn = sheetTarget();
  private readonly done = sheetTarget();
  private readonly flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly blur: ShaderMaterial;
  private readonly pastel: ShaderMaterial;
  private readonly sheet: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly shade: InstancedMesh<BoxGeometry, MeshBasicMaterial>;
  private readonly sun: DirectionalLight;
  /** How far away the sun is. */
  private readonly away: number;
  private taken = '';

  constructor(
    private readonly renderer: WebGLRenderer,
    place: PlaceId,
    plan: Plan,
    theme: Theme,
    style: StyleId,
  ) {
    this.land = new Land(place, plan, style);
    const { fog, root } = this.land;
    const lamps = lights(theme, Math.max(plan.width, plan.height));
    this.sun = lamps.find((lamp) => lamp instanceof DirectionalLight)!;
    this.away = this.sun.position.length();
    const { shadow } = this.sun;
    shadow.camera.far += LIFT * 2;
    shadow.camera.updateProjectionMatrix();
    shadow.intensity = 0.76;
    shadow.radius = 6;
    this.shade = this.boardShade(plan);
    this.scene.add(root, ...lamps, this.shade);
    this.scene.fog = fog;
    this.scene.background = fog.color;

    const { colorScheme: scheme } = theme;
    const program = (fragmentShader: string, uniforms: ShaderMaterial['uniforms']) =>
      new ShaderMaterial({
        vertexShader: SHEET,
        fragmentShader,
        uniforms,
        depthTest: false,
        depthWrite: false,
      });
    this.blur = program(BLUR, { map: { value: null }, along: { value: new Vector2() } });
    this.pastel = program(PASTEL, {
      map: { value: null },
      size: { value: new Vector2() },
      paper: {
        value:
          scheme === 'dark'
            ? new Color(fog.color).lerp(new Color(theme.board.floor), 0.35)
            : new Color(DRAWING.paper),
      },
      chalk: { value: new Color(DRAWING.chalk) },
      white: { value: WHITE[scheme] },
      haze: { value: new Color(fog.color) },
      calm: { value: new Vector4(CALM.gray, CALM.haze, CALM.edge[scheme], DARKNESS) },
    });
    this.sheet = new Mesh(new PlaneGeometry(2, 2), this.blur);
    this.sheet.frustumCulled = false;
  }

  get texture(): Texture {
    return this.done.texture;
  }

  /** What still moves, for the scene of the board. */
  get air(): Group {
    return this.land.air;
  }

  /** Whether the shadow in the last picture is turned another way, or the size is another. */
  isStale(spin: number): boolean {
    return this.taken !== this.keyFor(spin);
  }

  /**
   * Takes a new picture with the shadow of a board that is turned this far. The camera has to
   * look from the front, without swaying.
   */
  take(camera: PerspectiveCamera, spin: number): void {
    const { renderer } = this;
    const { x: width, y: height } = renderer.getDrawingBufferSize(new Vector2());
    if (!width || !height) return;
    this.taken = this.keyFor(spin);
    const share = Math.min(1, MOST_PIXELS / height);
    const [w, h] = [Math.ceil(width * share), Math.ceil(height * share)];
    for (const target of [this.raw, this.drawn]) target.setSize(w, h);
    // Whatever is blurred does not need every pixel.
    for (const target of [this.half, this.soft, this.done]) {
      target.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
    }

    this.land.sink(camera, LIFT);
    this.aimSun(camera);
    // The camera stays, so the board turns the other way.
    this.shade.rotation.y = -spin;
    renderer.shadowMap.needsUpdate = true;
    renderer.setRenderTarget(this.raw);
    renderer.render(this.scene, camera);
    this.smooth(this.raw, this.soft, SOFT, w / h);
    this.pastel.uniforms.map!.value = this.soft.texture;
    (this.pastel.uniforms.size!.value as Vector2).set((DOTS * w) / h, DOTS);
    this.pass(this.pastel, this.drawn);
    this.smooth(this.drawn, this.done, SOFTER, w / h);
    renderer.setRenderTarget(null);
    // The board casts shadows of its own.
    renderer.shadowMap.needsUpdate = true;
  }

  /** Keeps what still moves in its place while the camera goes around the board. */
  follow(camera: PerspectiveCamera): void {
    this.land.follow(camera);
  }

  dispose(): void {
    this.land.dispose();
    this.sun.dispose();
    this.shade.geometry.dispose();
    this.shade.material.dispose();
    this.shade.dispose();
    this.sheet.geometry.dispose();
    this.blur.dispose();
    this.pastel.dispose();
    for (const target of [this.raw, this.half, this.soft, this.drawn, this.done]) target.dispose();
  }

  private keyFor(spin: number): string {
    const { x, y } = this.renderer.getDrawingBufferSize(new Vector2());
    return `${x} ${y} ${spin.toFixed(3)}`;
  }

  /**
   * Turns the sun so that the shadow of the board stays in the picture: from this high it would
   * fall far outside, and it is the best sign of how high the board floats.
   */
  private aimSun(camera: PerspectiveCamera): void {
    const { x, y, z } = this.land.root.position;
    // From far away everything looks smaller, also the way of the shadow.
    const small = 1 + LIFT / camera.position.length();
    const near = slowing(Math.hypot(x, z), 5) * small;
    const aside = slowing(LIFT * 0.7, 3) * small;
    this.sun.position
      .set(x + aside * 0.92, y, z + near - aside * 0.39)
      .normalize()
      .multiplyScalar(-this.away);
  }

  /** Stands where the board is. Only its shadow can be seen, so it becomes part of the drawing. */
  private boardShade(plan: Plan): InstancedMesh<BoxGeometry, MeshBasicMaterial> {
    const cells = [...plan.floor, ...plan.walls];
    const shade = new InstancedMesh(
      new BoxGeometry(1.02, 0.7, 1.02),
      new MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
      cells.length,
    );
    const at = new Matrix4();
    cells.forEach(({ x, z }, i) => shade.setMatrixAt(i, at.makeTranslation(x, -0.25, z)));
    shade.castShadow = true;
    shade.frustumCulled = false;
    return shade;
  }

  private smooth(from: WebGLRenderTarget, to: WebGLRenderTarget, reach: number, aspect: number) {
    const { map, along } = this.blur.uniforms;
    const way = along!.value as Vector2;
    map!.value = from.texture;
    way.set(reach / DOTS / aspect, 0);
    this.pass(this.blur, this.half);
    map!.value = this.half.texture;
    way.set(0, reach / DOTS);
    this.pass(this.blur, to);
    map!.value = null;
  }

  private pass(program: ShaderMaterial, to: WebGLRenderTarget): void {
    this.sheet.material = program;
    this.renderer.setRenderTarget(to);
    this.renderer.render(this.sheet, this.flat);
  }
}
