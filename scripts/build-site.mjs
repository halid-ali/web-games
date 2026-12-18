// Assembles the GitHub Pages site: the portal at the root, each game's build in its own folder
// and the documentation site under docs/.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(root, 'site');

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
cpSync(join(root, 'portal'), out, { recursive: true });

for (const game of readdirSync(join(root, 'games'))) {
  const dist = join(root, 'games', game, 'dist');
  if (existsSync(dist)) cpSync(dist, join(out, game), { recursive: true });
}

const docs = join(root, '.vitepress', 'dist');
if (existsSync(docs)) cpSync(docs, join(out, 'docs'), { recursive: true });
