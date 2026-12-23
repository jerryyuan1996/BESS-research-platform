import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { fileURLToPath } from 'node:url';

const fixture = fileURLToPath(new URL('../../tests/fixtures/legacy-baseline.json', import.meta.url));
const generator = fileURLToPath(new URL('../../tests/fixtures/generate.mjs', import.meta.url));
const actual = JSON.parse(execFileSync(process.execPath, [generator], { encoding: 'utf8', maxBuffer: 1 << 24 }));
const expected = JSON.parse(readFileSync(fixture, 'utf8'));
const same = isDeepStrictEqual(actual, expected);
if (process.argv.includes('--report')) {
  console.log(same ? 'No change to the pinned legacy baseline.' : 'Legacy results differ. Obtain a reviewed explanation before changing the fixture.');
} else if (!same) {
  console.error('Legacy results differ from the frozen fixture.');
  process.exitCode = 1;
}
