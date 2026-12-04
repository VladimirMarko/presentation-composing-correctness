import { readFileSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseOutline } from '../src/outline.js';

const files = ['Slides.lean', 'ReferenceExercise.lean'];
const sources = files.map(file => readFileSync(`examples/${file}`, 'utf8'));
for (const [outline, count] of [['slide-outline.md', 19], ['ipa-outline.md', 21]]) {
  const frames = parseOutline(readFileSync(outline, 'utf8'), count);
  for (const [number, frame] of frames) {
    frame.codes.forEach((code, index) => {
      if (frame.languages[index] !== 'lean') return;
      // Companion excerpt markers use Walkthrough numbering. IPA's new
      // prose-only frame 10 shifts all later examples by one slide.
      const sourceNumber = outline === 'ipa-outline.md' && number > 10 ? number - 1 : number;
      const marker = `${sourceNumber}-${index}`;
      const expected = `-- BEGIN ${marker}\n${code}\n-- END ${marker}`;
      if (!sources.some(source => source.includes(expected))) throw new Error(`${outline}: slide ${marker} differs from the Lean source`);
    });
  }
}
const directory = mkdtempSync(join(tmpdir(), 'presentation-lean-'));
const lean = process.env.LEAN ?? 'lean';
function check(args) {
  const result = spawnSync(lean, args, { cwd: directory, env: { ...process.env, LEAN_PATH: directory }, encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stdout + result.stderr);
  return result.stdout;
}
try {
  // Elan discovers the version from its working directory, not this script's path.
  copyFileSync('lean-toolchain', join(directory, 'lean-toolchain'));
  files.forEach(file => copyFileSync(`examples/${file}`, join(directory, file)));
  check(['-DwarningAsError=true', '-o', 'Slides.olean', 'Slides.lean']);
  // Only the isolated exercise may have one admitted proof. Do not weaken the
  // warnings-as-errors check for the combinators or accept other diagnostics.
  const messages = check(['--json', 'ReferenceExercise.lean']).trim().split('\n').filter(Boolean).map(line => JSON.parse(line));
  if (messages.length !== 1 || messages[0].severity !== 'warning' || messages[0].data !== "declaration uses `sorry`") {
    throw new Error(`Expected only the exercise's missing-proof warning: ${JSON.stringify(messages)}`);
  }
  console.log('Core Lean checked without warnings; isolated reference exercise has its expected missing-proof warning.');
} finally {
  rmSync(directory, { recursive: true, force: true });
}
