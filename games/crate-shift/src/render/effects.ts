import {
  BoxGeometry,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  RingGeometry,
  Shape,
  ExtrudeGeometry,
  TetrahedronGeometry,
  type Vector3,
} from 'three';
import { createRng } from '@web-games/core';
import type { StyleId } from '../styles.ts';
import type { Theme } from '../theme.ts';
import { spot } from './spot.ts';
import { CRATE_SIZE } from './view.ts';

interface Bit {
  readonly at: Vector3;
  readonly speed: Vector3;
  readonly size: number;
  readonly spin: number;
  readonly life: number;
  readonly fall: number;
  readonly color: Color;
  age: number;
}

interface Fading {
  readonly mesh: Mesh<PlaneGeometry | RingGeometry, MeshBasicMaterial>;
  readonly ms: number;
  readonly from: number;
  readonly to: number;
  readonly opacity: number;
  age: number;
}

const MAX_BITS = 96;

/** Short-lived things on the board: dust, sparks, rings, light spots and the hint. */
export class Effects {
  readonly root = new Group();
  private readonly bits: Bit[] = [];
  private readonly fading: Fading[] = [];
  private readonly rng = createRng(23);
  private readonly flakes: InstancedMesh;
  private readonly glow = spot();
  private readonly hint = new Group();
  private readonly arrow: Mesh;
  private readonly marker: Mesh;
  private readonly helper = new Object3D();
  private readonly goal: Color;
  private readonly dust: Color;

  constructor(theme: Theme, style: StyleId) {
    this.goal = new Color(theme.board.goal);
    this.dust = new Color(theme.board.wall).lerp(new Color('white'), 0.25);
    const shape = style === 'voxel' ? new BoxGeometry(1, 1, 1) : new TetrahedronGeometry(0.75);
    this.flakes = new InstancedMesh(shape, new MeshBasicMaterial(), MAX_BITS);
    this.flakes.instanceMatrix.setUsage(DynamicDrawUsage);
    this.flakes.frustumCulled = false;
    for (let i = 0; i < MAX_BITS; i++) {
      this.flakes.setMatrixAt(i, new Matrix4().makeScale(0, 0, 0));
      this.flakes.setColorAt(i, this.goal);
    }

    const bright = new MeshBasicMaterial({ color: this.goal, side: DoubleSide });
    const outline = new Shape();
    outline.moveTo(-0.32, -0.1).lineTo(0.02, -0.1).lineTo(0.02, -0.27).lineTo(0.36, 0);
    outline.lineTo(0.02, 0.27).lineTo(0.02, 0.1).lineTo(-0.32, 0.1);
    const flat = new ExtrudeGeometry(outline, { depth: 0.08, bevelEnabled: false });
    // Lies flat and points along +x.
    flat.rotateX(-Math.PI / 2);
    this.arrow = new Mesh(flat, bright);
    const sides = style === 'voxel' ? 4 : 6;
    const ring = new RingGeometry(0.5, 0.6, sides, 1, sides === 4 ? Math.PI / 4 : 0);
    this.marker = new Mesh(ring.rotateX(-Math.PI / 2), bright);
    this.hint.add(this.arrow, this.marker);
    this.hint.visible = false;
    this.root.add(this.flakes, this.hint);
  }

  get busy(): boolean {
    return this.bits.length > 0 || this.fading.length > 0 || this.hint.visible;
  }

  /** Dust from under both sides of a pushed crate. `along` is the direction of the push. */
  kickDust(at: Vector3, along: Vector3): void {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const start = at.clone();
        start.x += along.z * side * 0.42 + along.x * (i * 0.25 - 0.4);
        start.z += along.x * side * 0.42 + along.z * (i * 0.25 - 0.4);
        start.y = 0.05;
        const speed = along.clone().multiplyScalar(-0.5);
        speed.x += along.z * side * 0.7 + this.random(-0.3, 0.3);
        speed.z += along.x * side * 0.7 + this.random(-0.3, 0.3);
        speed.y = this.random(0.5, 1.1);
        this.addBit(start, speed, this.random(0.06, 0.12), this.random(300, 520), 2, this.dust);
      }
    }
  }

  /** A crate has landed: sparks in all directions and a ring on the floor. */
  land(at: Vector3): void {
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2 + this.random(-0.2, 0.2);
      const speed = at.clone().set(Math.cos(angle), 0, Math.sin(angle));
      speed.multiplyScalar(this.random(1.2, 2.6));
      speed.y = this.random(2, 4);
      const start = at.clone();
      start.y = this.random(0.1, CRATE_SIZE);
      this.addBit(start, speed, this.random(0.05, 0.1), this.random(420, 760), 9, this.goal);
    }
    this.fade(new RingGeometry(0.42, 0.5, 32), at, 0.03, {
      ms: 480,
      from: 1,
      to: 2.7,
      opacity: 0.9,
    });
  }

  /** Lights up the cell the worker is walking to. */
  mark(at: Vector3): void {
    this.fade(new PlaneGeometry(1.5, 1.5), at, 0.025, { ms: 480, from: 0.6, to: 1, opacity: 0.95 });
  }

  showHint(crate: Vector3, along: Vector3): void {
    this.hint.visible = true;
    this.marker.position.set(crate.x, CRATE_SIZE + 0.06, crate.z);
    this.arrow.position.set(crate.x + along.x, 0.3, crate.z + along.z);
    this.arrow.rotation.y = Math.atan2(-along.z, along.x);
    this.arrow.userData.home = this.arrow.position.clone();
    this.arrow.userData.along = along.clone();
  }

  clearHint(): void {
    this.hint.visible = false;
  }

  update(ms: number, now: number, calm: boolean): void {
    const seconds = ms / 1000;
    for (const bit of this.bits) {
      bit.age += ms;
      bit.speed.y -= bit.fall * seconds;
      bit.at.addScaledVector(bit.speed, seconds);
      if (bit.at.y < 0.03) {
        bit.at.y = 0.03;
        bit.speed.multiplyScalar(0.5);
      }
    }
    this.bits.splice(0, this.bits.length, ...this.bits.filter((b) => b.age < b.life));
    for (let i = 0; i < MAX_BITS; i++) {
      const bit = this.bits[i];
      const { helper } = this;
      if (bit) {
        helper.position.copy(bit.at);
        helper.rotation.set(bit.age * bit.spin, bit.age * bit.spin * 0.7, 0);
        helper.scale.setScalar(bit.size * (1 - (bit.age / bit.life) ** 2));
        this.flakes.setColorAt(i, bit.color);
      } else {
        helper.scale.setScalar(0);
      }
      helper.updateMatrix();
      this.flakes.setMatrixAt(i, helper.matrix);
    }
    this.flakes.instanceMatrix.needsUpdate = true;
    if (this.flakes.instanceColor) this.flakes.instanceColor.needsUpdate = true;

    for (const f of [...this.fading]) {
      f.age += ms;
      const part = Math.min(1, f.age / f.ms);
      f.mesh.scale.setScalar(f.from + (f.to - f.from) * (1 - (1 - part) ** 3));
      f.mesh.material.opacity = f.opacity * (1 - part);
      if (part === 1) this.remove(f);
    }

    if (this.hint.visible) {
      const beat = calm ? 0 : Math.sin(now / 190);
      const { home, along } = this.arrow.userData as { home: Vector3; along: Vector3 };
      this.arrow.position.copy(home).addScaledVector(along, beat * 0.09);
      this.marker.scale.setScalar(1 + beat * 0.07);
    }
  }

  dispose(): void {
    for (const f of [...this.fading]) this.remove(f);
    this.glow.dispose();
    this.flakes.dispose();
    for (const mesh of [this.flakes, this.arrow, this.marker] as Mesh[]) {
      mesh.geometry.dispose();
      (mesh.material as MeshBasicMaterial).dispose();
    }
  }

  private random(min: number, max: number): number {
    return min + this.rng.next() * (max - min);
  }

  private addBit(
    at: Vector3,
    speed: Vector3,
    size: number,
    life: number,
    fall: number,
    color: Color,
  ): void {
    if (this.bits.length >= MAX_BITS) this.bits.shift();
    this.bits.push({
      at,
      speed,
      size,
      life,
      fall,
      color,
      spin: this.random(-0.012, 0.012),
      age: 0,
    });
  }

  private fade(
    shape: PlaneGeometry | RingGeometry,
    at: Vector3,
    height: number,
    look: { ms: number; from: number; to: number; opacity: number },
  ): void {
    const material = new MeshBasicMaterial({
      color: this.goal,
      transparent: true,
      depthWrite: false,
      map: shape instanceof PlaneGeometry ? this.glow : null,
    });
    const mesh = new Mesh(shape.rotateX(-Math.PI / 2), material);
    mesh.position.set(at.x, height, at.z);
    this.root.add(mesh);
    this.fading.push({ mesh, age: 0, ...look });
  }

  private remove(f: Fading): void {
    this.fading.splice(this.fading.indexOf(f), 1);
    this.root.remove(f.mesh);
    f.mesh.geometry.dispose();
    f.mesh.material.dispose();
  }
}
