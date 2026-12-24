import { Mesh, PCFShadowMap, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { parseLevel } from '../logic/index.ts';
import { STYLE_IDS, type StyleId } from '../styles.ts';
import { THEMES, type ThemeId } from '../theme.ts';
import { cellAt, planLevel, toVector } from './plan.ts';
import { View } from './view.ts';
import { Worker } from './worker.ts';
import { World } from './world.ts';

const SAMPLE = parseLevel(`
#####
#@$.#
#####`);
const [WIDTH, HEIGHT] = [320, 200];
const cache = new Map<ThemeId, Readonly<Record<StyleId, string>>>();

/** Pictures of every style in the given colors, made with the same models as the board. */
export function stylePreviews(themeId: ThemeId): Readonly<Record<StyleId, string>> {
  const known = cache.get(themeId);
  if (known) return known;
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(WIDTH, HEIGHT, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const theme = THEMES[themeId];
  const view = new View(new PerspectiveCamera(26, 1, 0.1, 300));
  const plan = planLevel(SAMPLE);
  view.fit(plan, WIDTH / HEIGHT);

  const draw = (style: StyleId): string => {
    const world = new World(plan, theme, style);
    const worker = new Worker(theme, style, world.solid);
    worker.pose({
      now: 0,
      phase: 0,
      walk: 0,
      push: 0,
      bumpAt: -Infinity,
      refuseAt: -Infinity,
      cheerAt: -Infinity,
      calm: true,
      seenFrom: 0,
    });
    worker.root.position.copy(toVector(cellAt(SAMPLE, SAMPLE.player)));
    const crate = new Mesh(world.crateShapes.plain, world.solid);
    crate.castShadow = true;
    crate.position.copy(toVector(cellAt(SAMPLE, SAMPLE.crates[0]!)));
    const scene = new Scene();
    scene.add(world.root, worker.root, crate);
    renderer.render(scene, view.camera);
    const picture = renderer.domElement.toDataURL();
    worker.dispose();
    world.dispose();
    return picture;
  };
  const pictures = Object.fromEntries(STYLE_IDS.map((id) => [id, draw(id)])) as Record<
    StyleId,
    string
  >;
  // Browsers allow only a few graphics contexts, so this one is given back at once.
  renderer.dispose();
  renderer.forceContextLoss();
  cache.set(themeId, pictures);
  return pictures;
}
