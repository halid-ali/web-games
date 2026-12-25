import {
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three';
import type { StyleId } from '../styles.ts';
import type { Theme } from '../theme.ts';
import { CHEER_MS, GREET_MS } from '../timing.ts';
import type { WorkerParts, WorkerRig } from './builder.ts';
import { Sculpture } from './sculpture.ts';
import { builderFor } from './world.ts';

/** What the worker is doing. The weights run from 0 to 1, so moves blend into each other. */
export interface Motion {
  /** Milliseconds, any clock. */
  readonly now: number;
  /** Grows by pi with every step, so each cell uses the other foot. */
  readonly phase: number;
  readonly walk: number;
  readonly push: number;
  /** When these started on the same clock; -Infinity for never. */
  readonly bumpAt: number;
  readonly refuseAt: number;
  readonly cheerAt: number;
  readonly greetAt?: number;
  readonly calm: boolean;
  /** Where the camera stands around the board: 0 is the front. */
  readonly seenFrom: number;
  /** For a camera at the height of his eyes, while the one of the board looks from above. */
  readonly upright?: boolean;
  /** How far he holds his arms from his body, as a share of the usual, for narrow places. */
  readonly arms?: number;
}

const BUMP_MS = 460;
const REFUSE_MS = 600;
const LEAN = -0.38;
/** Upright while he pushes, or his hands miss the crate towards the camera. */
const PUSH_UPRIGHT = 0.85;
const AXIS = new Vector3();
/** Everything together, so that he fills his cell but never touches the walls. */
const SIZE = 1.26;
const SIDES = [-1, 1] as const;

/** 0 before and after, and from 0 to 1 in between. */
function within(now: number, start: number, length: number): number | null {
  const part = (now - start) / length;
  return part >= 0 && part < 1 ? part : null;
}

/** An old miner with a big beard and a lamp on his helmet. Every joint is a group, moved by `pose`. */
export class Worker {
  /** Stands on the floor and turns around. */
  readonly root = new Group();
  /** Leans back a little, whatever way he looks, so his face shows from above. */
  private readonly lean = new Group();
  private readonly body = new Group();
  private readonly hips = new Group();
  private readonly torso = new Group();
  private readonly head = new Group();
  private readonly helmet = new Group();
  private readonly eyes: Object3D[] = [];
  private readonly arms: Group[] = [];
  private readonly forearms: Group[] = [];
  private readonly legs: Group[] = [];
  private readonly shins: Group[] = [];
  private readonly shapes: BufferGeometry[] = [];
  private readonly rig: WorkerRig;
  private readonly bright = new MeshBasicMaterial({ vertexColors: true });

  constructor(
    theme: Theme,
    style: StyleId,
    private readonly material: Material,
  ) {
    const pair = <T>(make: () => T): [T, T] => [make(), make()];
    const parts: WorkerParts = {
      torso: new Sculpture(),
      head: new Sculpture(),
      helmet: new Sculpture(),
      eyes: pair(() => new Sculpture()),
      arms: pair(() => new Sculpture()),
      forearms: pair(() => new Sculpture()),
      legs: pair(() => new Sculpture()),
      shins: pair(() => new Sculpture()),
      lamp: new Sculpture(),
    };
    const builder = builderFor(style);
    builder.worker(theme, parts);
    const { rig } = builder;
    this.rig = rig;

    const joint = (group: Group, parent: Object3D, at: [number, number, number], s: Sculpture) => {
      group.position.set(...at);
      group.add(this.mesh(s));
      parent.add(group);
      return group;
    };
    this.hips.position.y = rig.hip;
    this.body.add(this.hips);
    this.lean.add(this.body);
    this.lean.scale.setScalar(SIZE);
    this.root.add(this.lean);
    joint(this.torso, this.hips, [0, 0, 0], parts.torso);
    joint(this.head, this.torso, [0, ...rig.neck], parts.head);
    joint(this.helmet, this.head, [0, rig.helmet.y, rig.helmet.z], parts.helmet);
    const lamp = this.mesh(parts.lamp, this.bright);
    lamp.castShadow = false;
    this.helmet.add(lamp);
    SIDES.forEach((side, i) => {
      const arm = joint(
        new Group(),
        this.torso,
        [side * rig.shoulder[0], rig.shoulder[1], 0],
        parts.arms[i]!,
      );
      const leg = joint(new Group(), this.hips, [side * rig.hipWidth, 0.01, 0], parts.legs[i]!);
      this.arms.push(arm);
      this.legs.push(leg);
      this.forearms.push(joint(new Group(), arm, [side * 0.008, rig.elbow, 0], parts.forearms[i]!));
      this.shins.push(joint(new Group(), leg, [0, rig.knee, 0], parts.shins[i]!));
      const eye = this.mesh(parts.eyes[i]!);
      eye.position.set(side * rig.eye[0], rig.eye[1], rig.eye[2]);
      this.head.add(eye);
      this.eyes.push(eye);
    });
  }

  dispose(): void {
    for (const shape of this.shapes) shape.dispose();
    this.bright.dispose();
  }

  /** Bends every joint for this moment. A negative angle swings a hanging limb forward. */
  pose(m: Motion): void {
    const { now, walk, push, calm } = m;
    const swing = Math.sin(m.phase);
    const lift = Math.cos(m.phase);
    const idle = Math.max(0, 1 - walk - push);
    const moving = Math.max(walk, push);
    const mix = MathUtils.lerp;

    const stride = mix(0.62, 0.55, push) * moving;
    [-swing, swing].forEach((v, i) => {
      this.legs[i]!.rotation.set(v * stride - push * 0.12, 0, 0);
      // The knee bends while its foot travels forward.
      const bend = Math.max(0, i ? -lift : lift);
      this.shins[i]!.rotation.x = bend * 0.95 * moving + push * 0.18;
    });
    this.body.position.y = 0;
    // Away from the camera, wherever it is.
    const turn = this.root.rotation.y - m.seenFrom;
    this.lean.quaternion.setFromAxisAngle(
      AXIS.set(Math.cos(turn), 0, Math.sin(turn)),
      m.upright ? 0 : LEAN * (1 - push * PUSH_UPRIGHT),
    );
    this.hips.position.set(
      0,
      this.rig.hip + (Math.abs(lift) * 0.03 - 0.02) * walk - push * 0.035,
      0,
    );
    this.hips.position.z = push * 0.09;
    this.hips.rotation.y = swing * 0.12 * walk;

    const breath = calm ? 0 : Math.sin(now / 520) * idle;
    this.torso.rotation.set(0.07 * walk + 0.26 * push, -swing * 0.2 * walk, swing * 0.035 * walk);
    this.torso.scale.set(1 + breath * 0.012, 1 + breath * 0.018, 1 + breath * 0.012);
    [swing, -swing].forEach((v, i) => {
      const side = SIDES[i]!;
      const forward = mix(v * 0.8 * walk, -1.72 + v * 0.05, push);
      this.arms[i]!.rotation.set(
        forward,
        0,
        side * mix(this.rig.arms + breath * 0.02, -0.02, push),
      );
      const elbow = -0.28 - 0.5 * walk - Math.max(0, -v) * 0.35 * walk;
      this.forearms[i]!.rotation.set(mix(elbow, -0.22, push), 0, 0);
    });

    this.head.rotation.set(-0.2 * push - 0.03 * walk, swing * 0.1 * walk, -swing * 0.03 * walk);
    this.helmet.position.set(0, this.rig.helmet.y, this.rig.helmet.z);
    this.helmet.rotation.x = this.rig.helmet.tilt;
    const blink = !calm && now % 3300 < 120 ? 0.12 : 1;
    for (const eye of this.eyes) eye.scale.y = blink;
    if (m.seenFrom) this.watch(m.seenFrom - this.root.rotation.y, m.seenFrom, idle);
    else if (!calm) this.wait(now, idle);

    const bump = within(now, m.bumpAt, BUMP_MS);
    if (bump !== null) this.bump(bump);
    const refuse = within(now, m.refuseAt, REFUSE_MS);
    if (refuse !== null) this.refuse(refuse);
    const cheer = within(now, m.cheerAt, CHEER_MS);
    if (cheer !== null && !calm) this.cheer(cheer, now);
    const greet = within(now, m.greetAt ?? -Infinity, GREET_MS);
    if (greet !== null && cheer === null && !calm) this.greet(greet, now);
    if (m.arms !== undefined && cheer === null) {
      for (const arm of this.arms) arm.rotation.z *= m.arms;
    }
  }

  /** Follows the player with his eyes while the board turns, as far as his neck goes. */
  private watch(angle: number, spin: number, idle: number): void {
    const side = Math.atan2(Math.sin(angle), Math.cos(angle));
    // Behind his back he looks ahead again, instead of snapping from one side to the other.
    const reach = Math.min(1, (Math.PI - Math.abs(side)) / 0.8);
    const turned = MathUtils.clamp(side, -1.15, 1.15) * reach * idle;
    // Starts and ends softly near the front.
    this.head.rotation.y += turned * Math.min(1, Math.abs(Math.sin(spin / 2)) * 4);
  }

  /** Looks around now and then, and straightens his helmet. */
  private wait(now: number, idle: number): void {
    const part = (now % 7000) / 7000;
    if (part > 0.25 && part < 0.55) {
      this.head.rotation.y += Math.sin(((part - 0.25) / 0.3) * Math.PI * 2) * 0.55 * idle;
    }
    if (part > 0.7 && part < 0.85 && idle > 0.5) {
      const reach = Math.sin(((part - 0.7) / 0.15) * Math.PI) * idle;
      this.arms[1]!.rotation.set(-2.5 * reach, 0, MathUtils.lerp(this.rig.arms, -0.38, reach));
      this.forearms[1]!.rotation.x = -0.28 - 0.85 * reach;
      this.helmet.rotation.x = this.rig.helmet.tilt - 0.14 * reach;
      this.head.rotation.x += 0.12 * reach;
    }
  }

  /** Runs into something: he staggers back and his helmet hops. */
  private bump(part: number): void {
    const hit = part < 0.22 ? part / 0.22 : Math.max(0, 1 - (part - 0.22) / 0.35);
    const fly = part > 0.18 ? Math.sin(Math.min(1, (part - 0.18) / 0.6) * Math.PI) : 0;
    this.hips.position.z = hit * 0.13;
    this.torso.rotation.x +=
      part < 0.3 ? 0.2 * hit : -0.42 * Math.sin(((part - 0.3) / 0.7) * Math.PI);
    this.head.rotation.x -= fly * 0.25;
    this.helmet.position.y += fly * 0.16;
    this.helmet.rotation.x = this.rig.helmet.tilt - fly * 0.3;
    SIDES.forEach((side, i) => (this.arms[i]!.rotation.z = side * (this.rig.arms + fly * 0.9)));
  }

  /** "No way": shakes his head and opens his hands. */
  private refuse(part: number): void {
    const open = Math.sin(part * Math.PI);
    this.head.rotation.y = Math.sin(part * Math.PI * 4) * 0.5 * (1 - part * 0.4);
    SIDES.forEach((side, i) => {
      this.arms[i]!.rotation.z = side * (this.rig.arms + open * 0.5);
      this.forearms[i]!.rotation.x = -0.28 - open * 1.1;
    });
  }

  /** Waves with the arm on the left of the picture. */
  private greet(part: number, now: number): void {
    const up = MathUtils.smoothstep(Math.min(part, 1 - part), 0, 0.14);
    const [arm, forearm] = [this.arms[0]!, this.forearms[0]!];
    arm.rotation.set(-0.25 * up, 0, MathUtils.lerp(arm.rotation.z, -2.7, up));
    forearm.rotation.set(
      MathUtils.lerp(forearm.rotation.x, -0.25, up),
      0,
      Math.sin(now / 95) * 0.42 * up,
    );
  }

  /** Throws the helmet up, jumps after it and catches it with his head. */
  private cheer(part: number, now: number): void {
    const [START, END] = [0.12, 0.86];
    const up = Math.min(1, part / START) * (part > END ? 1 - (part - END) / (1 - END) : 1);
    const toss = Math.min(1, Math.max(0, (part - START) / 0.5));
    const jumping = part > START && part < END;
    const hop = jumping ? Math.abs(Math.sin(((part - START) / (END - START)) * Math.PI * 3)) : 0;
    this.body.position.y = hop * 0.17;
    if (part < START) this.hips.position.y -= Math.sin((part / START) * Math.PI) * 0.05;
    SIDES.forEach((side, i) => {
      const wave = Math.sin(now / 70 + i * 2) * 0.16;
      this.arms[i]!.rotation.set(
        -2.85 * up,
        0,
        side * MathUtils.lerp(this.rig.arms, 0.62 + wave, up),
      );
      this.forearms[i]!.rotation.x = MathUtils.lerp(-0.28, -0.12, up);
      this.legs[i]!.rotation.x = (i ? -0.4 : 0.35) * hop;
      this.shins[i]!.rotation.x = hop * 0.7;
    });
    this.torso.rotation.x = -0.1 * up;
    this.head.rotation.set(-0.32 * up, 0, 0);
    this.helmet.position.y += 4 * toss * (1 - toss) * 0.62;
    this.helmet.rotation.x = this.rig.helmet.tilt - toss * Math.PI * 4;
  }

  private mesh(sculpture: Sculpture, material = this.material): Mesh {
    const shape = sculpture.build();
    this.shapes.push(shape);
    const mesh = new Mesh(shape, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
}
