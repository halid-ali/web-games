import type { Shape } from '../sprites.ts';
import type { BoardColors } from '../theme.ts';

/** One shape as SVG markup on the 20 x 20 unit cell, the same geometry Phaser draws. */
function shapeSvg(shape: Shape, colors: BoardColors): string {
  const paint = (fill?: keyof BoardColors, stroke?: keyof BoardColors, width = 1) =>
    `fill="${fill ? colors[fill] : 'none'}"` +
    (stroke ? ` stroke="${colors[stroke]}" stroke-width="${width}"` : '');
  switch (shape.kind) {
    case 'rect':
      return `<rect x="${shape.x}" y="${shape.y}" width="${shape.w}" height="${shape.h}" rx="${shape.r ?? 0}" ${paint(shape.fill, shape.stroke, shape.lineWidth)}/>`;
    case 'circle':
      return `<circle cx="${shape.cx}" cy="${shape.cy}" r="${shape.r}" ${paint(shape.fill, shape.stroke, shape.lineWidth)}/>`;
    case 'line':
      return `<path d="M${shape.x1} ${shape.y1}L${shape.x2} ${shape.y2}" stroke="${colors[shape.stroke]}" stroke-width="${shape.lineWidth}"/>`;
    case 'pixels': {
      // Each figure pixel is 2 units, centered like the Phaser renderer does it.
      const cols = shape.rows[0]?.length ?? 0;
      const ox = (20 - cols * 2) / 2;
      const oy = (20 - shape.rows.length * 2) / 2;
      const paths = new Map<string, string[]>();
      shape.rows.forEach((row, y) => {
        [...row].forEach((ch, x) => {
          const key = shape.colors[ch];
          if (!key) return;
          const list = paths.get(colors[key]) ?? [];
          list.push(`M${ox + x * 2} ${oy + y * 2}h2v2h-2z`);
          paths.set(colors[key], list);
        });
      });
      const body = [...paths].map(([c, d]) => `<path d="${d.join('')}" fill="${c}"/>`).join('');
      return `<g shape-rendering="crispEdges">${body}</g>`;
    }
  }
}

/** A row of cells, each a stack of sprites, as one SVG. Used for the style previews. */
export function spritesSvg(cells: readonly (readonly Shape[])[], colors: BoardColors): string {
  const body = cells
    .map(
      (shapes, i) =>
        `<g transform="translate(${i * 20} 0)">${shapes.map((s) => shapeSvg(s, colors)).join('')}</g>`,
    )
    .join('');
  return `<svg viewBox="0 0 ${cells.length * 20} 20" aria-hidden="true">${body}</svg>`;
}
