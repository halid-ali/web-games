import {
  AdditiveBlending,
  DataTexture,
  LinearFilter,
  RGBAFormat,
  SpriteMaterial,
  type Texture,
} from 'three';

/** A soft round spot, computed so that no image has to be loaded. */
export function spot(): DataTexture {
  const size = 32;
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const [x, y] = [(i % size) - 15.5, Math.floor(i / size) - 15.5];
    const glow = Math.max(0, 1 - Math.hypot(x, y) / 15.5);
    data.set([255, 255, 255, Math.round(255 * glow * glow)], i * 4);
  }
  const texture = new DataTexture(data, size, size, RGBAFormat);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/** Strength of the shine around a lamp. */
export const LAMP_SHINE = 0.5;

export function shineMaterial(soft: Texture, color: string): SpriteMaterial {
  return new SpriteMaterial({
    map: soft,
    color,
    opacity: LAMP_SHINE,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
}
