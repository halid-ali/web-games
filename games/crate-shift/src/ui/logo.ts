type Outline = readonly (readonly [number, number])[];

const bar = (x: number, y: number, w: number, h: number): Outline => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

/** Stencil letters like on a crate, 40 wide and 50 high. */
const LETTERS: Readonly<Record<string, readonly Outline[]>> = {
  C: [
    [
      [8, 0],
      [40, 0],
      [40, 13],
      [13, 13],
      [13, 23],
      [0, 23],
      [0, 8],
    ],
    [
      [0, 27],
      [13, 27],
      [13, 37],
      [40, 37],
      [40, 50],
      [8, 50],
      [0, 42],
    ],
  ],
  R: [
    bar(0, 0, 13, 50),
    [
      [17, 0],
      [32, 0],
      [40, 8],
      [40, 22],
      [32, 30],
      [17, 30],
      [17, 19],
      [27, 19],
      [27, 12],
      [17, 12],
    ],
    [
      [17, 34],
      [31, 34],
      [40, 50],
      [25, 50],
    ],
  ],
  A: [
    [
      [8, 0],
      [18, 0],
      [18, 12],
      [13, 12],
      [13, 50],
      [0, 50],
      [0, 8],
    ],
    [
      [22, 0],
      [32, 0],
      [40, 8],
      [40, 50],
      [27, 50],
      [27, 12],
      [22, 12],
    ],
    bar(17, 24, 6, 11),
  ],
  T: [bar(0, 0, 40, 13), bar(13.5, 17, 13, 33)],
  E: [bar(0, 0, 13, 50), bar(17, 0, 23, 12), bar(17, 19, 18, 12), bar(17, 38, 23, 12)],
  S: [
    [
      [8, 0],
      [40, 0],
      [40, 12],
      [13, 12],
      [13, 19],
      [18, 19],
      [18, 31],
      [8, 31],
      [0, 23],
      [0, 8],
    ],
    [
      [22, 19],
      [32, 19],
      [40, 27],
      [40, 42],
      [32, 50],
      [0, 50],
      [0, 38],
      [27, 38],
      [27, 31],
      [22, 31],
    ],
  ],
  H: [bar(0, 0, 13, 50), bar(27, 0, 13, 50), bar(17, 19, 6, 12)],
  I: [bar(13.5, 0, 13, 50)],
  F: [bar(0, 0, 13, 50), bar(17, 0, 23, 12), bar(17, 19, 18, 12)],
};

const DEPTH = 7;
const GAP = 7;

function line(word: string, left: number, top: number): string {
  let x = left;
  let path = '';
  for (const letter of word) {
    // The narrow letter stands in the middle of its box.
    const [inset, width] = letter === 'I' ? [13.5, 13] : [0, 40];
    for (const outline of LETTERS[letter]!) {
      path += `M${outline.map(([a, b]) => `${a + x - inset} ${b + top}`).join('L')}Z`;
    }
    x += width + GAP;
  }
  return path;
}

/** The name of the game. Its second line is pushed to the side, like a crate. */
export function logo(name: string): string {
  const path = line('CRATE', 3, 3) + line('SHIFT', 33, 66);
  const edge = Array.from(
    { length: DEPTH },
    (_, i) => `<path class="logo-edge" transform="translate(0 ${DEPTH - i})" d="${path}"/>`,
  );
  return `<svg viewBox="0 0 244 126" role="img" aria-label="${name}">${edge.join('')}<path class="logo-front" d="${path}"/></svg>`;
}
