import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { parseOutline } from '../src/outline.js';

const source = readFileSync('examples/Slides.lean', 'utf8');
const frames = parseOutline(readFileSync('slide-outline.md', 'utf8'));
for (const [number, frame] of frames) {
  frame.codes.forEach((code, index) => {
    if (frame.languages[index] !== 'lean') return;
    const marker = `${number}-${index}`;
    const expected = `-- BEGIN ${marker}\n${code}\n-- END ${marker}`;
    if (!source.includes(expected)) throw new Error(`Slide ${marker} differs from the checked Lean source`);
  });
}
const result = spawnSync(process.env.LEAN ?? 'lean', ['-DwarningAsError=true', 'examples/Slides.lean'], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exit(result.status ?? 1);
