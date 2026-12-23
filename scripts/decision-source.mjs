import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const revision = 'ec3e3670bdac0b2fe2d6326ffa55e7d8eb521ea2';
const git = (...args) => execFileSync('git', args, { cwd: fileURLToPath(new URL('../', import.meta.url)), maxBuffer: 8 << 20 });
const paths = git('ls-tree', '-r', '-z', '--name-only', revision).toString().split('\0')
  .filter(file => file.endsWith('.md') && !file.startsWith('local-data/'));
const requested = process.argv[2];
if (!requested) console.log(paths.join('\n'));
else if (paths.includes(requested)) process.stdout.write(git('show', revision + ':' + requested));
else throw new Error('Expected a tracked record from npm run decision:source');
