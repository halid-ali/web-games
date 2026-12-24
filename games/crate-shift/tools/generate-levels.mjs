// Prints level candidates as JSON, hardest first.
// Usage: node games/crate-shift/tools/generate-levels.mjs [first seed] [crates] [seconds]
import { generate } from './level-generator.ts';

const [first = 1, crates = 4, seconds = 30] = process.argv.slice(2).map(Number);
const end = Date.now() + seconds * 1000;
const found = [];
for (let seed = first; Date.now() < end; seed++) found.push(generate(seed, crates));
found.sort((a, b) => b.score - a.score);
console.log(JSON.stringify(found, null, 2));
