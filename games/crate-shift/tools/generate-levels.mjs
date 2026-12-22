// Prints level candidates as JSON, hardest first.
// Usage: node games/crate-shift/tools/generate-levels.mjs [seed] [min pushes] [seconds]
import { generateAll } from './level-generator.ts';

const [seed = 1, minPushes = 17, seconds = 30] = process.argv.slice(2).map(Number);
const found = generateAll(seed, minPushes, seconds * 1000);
found.sort((a, b) => b.pushes - a.pushes);
console.log(JSON.stringify(found, null, 2));
