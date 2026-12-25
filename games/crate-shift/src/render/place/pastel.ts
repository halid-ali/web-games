/** Programs for the graphics chip. They work on a flat sheet that covers the whole picture. */
export const SHEET = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }`;

/** Blurs along one direction. */
export const BLUR = `
  varying vec2 vUv;
  uniform sampler2D map;
  uniform vec2 along;
  void main() {
    vec3 sum = vec3(0.0);
    float all = 0.0;
    for (int i = -6; i <= 6; i++) {
      float part = float(i) / 3.0;
      float weight = exp(-0.5 * part * part);
      sum += texture2D(map, vUv + along * part).rgb * weight;
      all += weight;
    }
    gl_FragColor = vec4(sum / all, 1.0);
  }`;

/** Draws a blurred picture again in chalk. Colors are mixed the way people see them. */
export const PASTEL = `
  varying vec2 vUv;
  uniform sampler2D map;
  /** The picture in dots of the drawing, so strokes are equally wide on every screen. */
  uniform vec2 size;
  uniform vec3 paper;
  uniform vec3 chalk;
  /** How much white the chalk mixes into every color. */
  uniform float white;
  uniform vec3 haze;
  /** Gray, haze, darker edges and darkness, each from 0 to 1. */
  uniform vec4 calm;

  float chance(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(chance(i), chance(i + vec2(1.0, 0.0)), f.x),
      mix(chance(i + vec2(0.0, 1.0)), chance(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  vec3 seen(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
  vec3 color(vec2 p) { return seen(texture2D(map, p / size).rgb); }
  float light(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

  /** A hand fills one area after the other, each with strokes in one direction. */
  float direction(vec2 p) {
    vec2 q = p / 170.0 + (vec2(noise(p / 24.0), noise(p / 24.0 + 50.0)) - 0.5) * 0.22;
    vec2 cell = floor(q);
    float best = 9.0;
    float mine = 0.0;
    for (int i = -1; i <= 1; i++) {
      for (int j = -1; j <= 1; j++) {
        vec2 other = cell + vec2(float(i), float(j));
        vec2 at = other + 0.15 + 0.7 * vec2(chance(other + 31.0), chance(other + 77.0));
        float far = length(q - at);
        if (far < best) { best = far; mine = chance(other + 5.0); }
      }
    }
    return mine - 0.05;
  }

  void main() {
    vec2 p = vUv * size;
    vec3 back = seen(paper);
    float turn = direction(p);
    vec2 way = vec2(cos(turn), sin(turn));
    vec2 aside = vec2(-way.y, way.x);

    // Every dab takes one color, from its own middle.
    vec2 dab = vec2(27.0, 8.5);
    vec2 q = vec2(dot(p, way), dot(p, aside)) / dab;
    vec2 cell = floor(q);
    float best = 9.0;
    vec2 mid = q;
    for (int i = -1; i <= 1; i++) {
      for (int j = -1; j <= 1; j++) {
        vec2 other = cell + vec2(float(i), float(j));
        vec2 at = other + 0.2 + 0.6 * vec2(chance(other), chance(other + 17.0));
        float far = length((q - at) * vec2(1.0, 0.85)) + noise(p / 6.0) * 0.22;
        if (far < best) { best = far; mid = at; }
      }
    }
    vec2 from = way * mid.x * dab.x + aside * mid.y * dab.y;
    vec3 c = mix(color(from), color(p), 0.35) * (0.95 + chance(floor(mid * 7.0)) * 0.1);
    c = mix(clamp(mix(vec3(light(c)), c, 1.12), 0.0, 1.0), seen(chalk), white);

    // The chalk skips over the hollows of the paper and leaves lines where it was dragged.
    float tooth = noise(p / 1.15) * 0.6 + noise(p / 2.6) * 0.4;
    vec2 d = vec2(dot(p, way), dot(p, aside));
    d.y += (noise(vec2(d.x / 55.0, d.y / 90.0)) - 0.5) * 5.0;
    float row = floor(d.y / 2.2);
    float drag = noise(vec2(d.x / 60.0 + chance(vec2(row, 3.0)) * 9.0, d.y / 2.2));
    c = mix(back, c, 0.42 + smoothstep(0.12, 0.5, tooth * 0.62 + drag * 0.5) * 0.58);

    c = mix(c, vec3(light(c)), calm.x);
    c = mix(c, seen(haze), calm.y);
    c *= 1.0 - calm.z * smoothstep(0.35, 1.5, length((vUv - 0.5) * 2.0));
    c *= 1.0 - calm.w;
    gl_FragColor = vec4(pow(c, vec3(2.2)), 1.0);
  }`;
