// Exact-output examples, including controls. These are regression tests, not
// a statistical estimate of performance on arbitrary real-world data.
import { readFileSync } from 'node:fs';
import { redact } from '../src/redact.mjs';
const cases = JSON.parse(readFileSync(new URL('../tests/cases.json', import.meta.url), 'utf8'));
let match = 0,
  control = 0,
  changed = 0,
  unchanged = 0;
for (const [title, source, expected, terms = []] of cases) {
  const isControl = source === expected;
  isControl ? control++ : match++;
  if (redact(source, { terms }).text === expected) {
    isControl ? unchanged++ : changed++;
  } else {
    console.error('Mismatch: ' + title);
    process.exitCode = 1;
  }
}
console.log(
  'Synthetic examples, exact output: ' +
    changed +
    '/' +
    match +
    ' redactions, ' +
    unchanged +
    '/' +
    control +
    ' controls left intact.',
);
