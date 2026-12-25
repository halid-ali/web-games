import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Matrix3,
  Matrix4,
  Quaternion,
  Euler,
  Vector3,
} from 'three';
import type { Rng } from '@web-games/core';

export type Triple = readonly [number, number, number];

export interface PartOptions {
  readonly at?: Triple;
  readonly rotate?: Triple;
  readonly scale?: Triple | number;
  /** Moves corners by up to this much, for a hand-carved look. Shared corners stay shared. */
  readonly rough?: number;
  /** Difference in lightness between the facets, 0.1 = 10%. */
  readonly shades?: number;
  /** Needed for `rough` and `shades`. */
  readonly rng?: Rng;
}

/**
 * Collects many small colored shapes into one mesh. A crate has 17 parts and a level has
 * hundreds of stones; drawing them one by one would be far too slow on a phone.
 */
export class Sculpture {
  private readonly positions: number[] = [];
  private readonly normals: number[] = [];
  private readonly colors: number[] = [];
  private readonly cells: number[] = [];
  private cell: readonly [number, number] = [0, 0];

  /** Everything added from now on belongs to the cell at this place and moves with it. */
  startCell(x: number, z: number): void {
    this.cell = [x, z];
  }

  /** Adds a shape and disposes of the given geometry. */
  add(shape: BufferGeometry, color: Color | string, options: PartOptions = {}): this {
    const { at = [0, 0, 0], rotate = [0, 0, 0], scale = 1, rough = 0, shades = 0, rng } = options;
    const flat = shape.index ? shape.toNonIndexed() : shape;
    const position = flat.getAttribute('position');
    const normal = flat.getAttribute('normal');
    const size =
      typeof scale === 'number' ? new Vector3(scale, scale, scale) : new Vector3(...scale);
    const matrix = new Matrix4().compose(
      new Vector3(...at),
      new Quaternion().setFromEuler(new Euler(...rotate)),
      size,
    );
    const normalMatrix = new Matrix3().getNormalMatrix(matrix);
    const tint = new Color(color);
    const moved = new Map<string, Vector3>();
    const v = new Vector3();
    let shade = 1;
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i);
      if (rough && rng) {
        const key = `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`;
        let shift = moved.get(key);
        if (!shift) {
          shift = new Vector3(rng.next() - 0.5, rng.next() - 0.5, rng.next() - 0.5);
          moved.set(key, shift.multiplyScalar(rough));
        }
        v.add(shift);
      }
      v.applyMatrix4(matrix);
      this.positions.push(v.x, v.y, v.z);
      this.cells.push(...this.cell);
      v.fromBufferAttribute(normal, i).applyMatrix3(normalMatrix).normalize();
      this.normals.push(v.x, v.y, v.z);
      // One shade per triangle, so every facet catches the light a little differently.
      if (shades && rng && i % 3 === 0) shade = 1 + (rng.next() - 0.5) * shades;
      this.colors.push(tint.r * shade, tint.g * shade, tint.b * shade);
    }
    if (flat !== shape) flat.dispose();
    shape.dispose();
    return this;
  }

  /** Adds finished triangles, nine numbers for each, with one color per triangle. */
  addTriangles(corners: readonly number[], colors: readonly Color[]): void {
    const shape = new BufferGeometry();
    shape.setAttribute('position', new BufferAttribute(new Float32Array(corners), 3));
    shape.computeVertexNormals();
    const first = this.colors.length;
    this.add(shape, 'white');
    colors.forEach((color, i) => {
      for (let corner = 0; corner < 3; corner++) {
        color.toArray(this.colors, first + i * 9 + corner * 3);
      }
    });
  }

  /**
   * Changes the color of every corner, depending on where it is and which way it faces. With
   * three corners at a time (a facet) or six (the face of a cube) all of them count as one place,
   * their middle, so that the face keeps an even color.
   */
  recolor(
    change: (color: Color, at: Vector3, normal: Vector3) => void,
    corners: 1 | 3 | 6 = 1,
  ): void {
    const [color, at, corner, normal] = [new Color(), new Vector3(), new Vector3(), new Vector3()];
    for (let first = 0; first < this.positions.length; first += corners * 3) {
      const end = first + corners * 3;
      at.set(0, 0, 0);
      for (let i = first; i < end; i += 3) at.add(corner.fromArray(this.positions, i));
      at.divideScalar(corners);
      for (let i = first; i < end; i += 3) {
        change(color.fromArray(this.colors, i), at, normal.fromArray(this.normals, i));
        color.toArray(this.colors, i);
      }
    }
  }

  /** Adds one face of a cube. `axis` 0 to 2 is x, y, z; `side` is -1 or 1. */
  addFace(center: Triple, size: number, axis: 0 | 1 | 2, side: -1 | 1, color: Color): void {
    const half = size / 2;
    const [u, w] = [(axis + 1) % 3, (axis + 2) % 3] as [0 | 1 | 2, 0 | 1 | 2];
    const corner = (a: number, b: number): [number, number, number] => {
      const p: [number, number, number] = [...center];
      p[axis] += side * half;
      p[u] += a * half;
      p[w] += b * half;
      return p;
    };
    const quad = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)] as const;
    // Counter-clockwise seen from outside.
    const order = side === 1 ? ([0, 1, 2, 0, 2, 3] as const) : ([0, 2, 1, 0, 3, 2] as const);
    for (const i of order) {
      this.positions.push(...quad[i]);
      this.cells.push(...this.cell);
      this.normals.push(axis === 0 ? side : 0, axis === 1 ? side : 0, axis === 2 ? side : 0);
      this.colors.push(color.r, color.g, color.b);
    }
  }

  build(): BufferGeometry {
    const geometry = new BufferGeometry();
    const set = (name: string, values: number[]) =>
      geometry.setAttribute(name, new BufferAttribute(new Float32Array(values), 3));
    set('position', this.positions);
    set('normal', this.normals);
    set('color', this.colors);
    geometry.setAttribute('cell', new BufferAttribute(new Float32Array(this.cells), 2));
    return geometry;
  }
}

/** Cubes on a grid. Faces between two cubes are never seen, so they are left out. */
export class Voxels {
  private readonly cubes = new Map<string, { at: Triple; color: Color; glow: boolean }>();
  /** Tells which cell a cube belongs to; without it all stay in the sculpture's cell. */
  cellOf: ((x: number, z: number) => readonly [number, number]) | null = null;

  constructor(
    private readonly size: number,
    private readonly origin: Triple = [0, 0, 0],
  ) {}

  /** `x`, `y`, `z` count cubes from the origin and may be fractions, like halves. */
  set(x: number, y: number, z: number, color: Color | string, glow = false): this {
    this.cubes.set(this.key(x, y, z), { at: [x, y, z], color: new Color(color), glow });
    return this;
  }

  /** Fills a block, centered on x and z. The painter may leave cubes out with null. */
  block(
    [width, height, depth]: Triple,
    paint: (x: number, y: number, z: number) => Color | string | null,
  ): this {
    for (let x = 0; x < width; x++) {
      for (let y = 0; y < height; y++) {
        for (let z = 0; z < depth; z++) {
          const color = paint(x, y, z);
          if (color) this.set(x - (width - 1) / 2, y, z - (depth - 1) / 2, color);
        }
      }
    }
    return this;
  }

  /** Cubes that glow go into a sculpture of their own. */
  addTo(matte: Sculpture, lit: Sculpture = matte): void {
    for (const { at, color, glow } of this.cubes.values()) {
      const sculpture = glow ? lit : matte;
      const center = at.map((v, i) => this.origin[i]! + v * this.size) as [number, number, number];
      if (this.cellOf) sculpture.startCell(...this.cellOf(center[0], center[2]));
      for (const axis of [0, 1, 2] as const) {
        for (const side of [-1, 1] as const) {
          const next: [number, number, number] = [...at];
          next[axis] += side;
          if (!this.cubes.has(this.key(...next))) {
            sculpture.addFace(center, this.size, axis, side, color);
          }
        }
      }
    }
  }

  private key(x: number, y: number, z: number): string {
    return `${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}`;
  }
}
