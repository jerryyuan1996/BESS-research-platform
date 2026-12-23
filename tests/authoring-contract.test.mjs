import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { metadataErrors } from '../scripts/ci/metadata.mjs';
import { renderPullRequestBody } from '../etl/drift/report.mjs';
import { FREE_MINUTES } from '../scripts/ci/minutes.mjs';
const read = file => readFileSync(file, 'utf8');

test('review metadata excludes restricted literals and opens with three decision lines', () => {
  const body = renderPullRequestBody({ material: [], runAt: '2026-12-19T00:00:00Z' });
  const check = fields => metadataErrors(fields, ['SYNTHETIC_PRIVATE']);
  assert.deepEqual(check({ pull: { body } }), []);
  assert.equal(check({ pull: { body: body.replace('Cost or risk', 'WP-5') } }).length, 1);
  assert.equal(check({ pull: { body: '' } }).length, 3);
  const token = 'SYNTHETIC_PRIVATE';
  const issues = check({branch:token, message:token, pull:{title:token, body:body + token, head:{ref:token}}});
  assert.equal(issues.length, 5);
  assert.ok(!issues.join('').includes(token));
  assert.match(read('.githooks/commit-msg'), /exec node scripts\/ci\/metadata\.mjs "\$1"/);
  assert.match(read('.github/workflows/ci.yml'), /^ +run: node scripts\/ci\/metadata\.mjs$/m);
});

test('frozen reference checks cannot rewrite their comparison target or hide generator failure', t => {
  const root = mkdtempSync(join(tmpdir(), 'legacy-check-'));
  t.after(() => rmSync(root, {recursive:true, force:true}));
  const dir = join(root, 'tests/fixtures');
  mkdirSync(dir, { recursive:true });
  mkdirSync(join(root, 'scripts/ci'), { recursive:true });
  const file = 'scripts/ci/legacy-check.mjs';
  copyFileSync(file, join(root,file));
  const pinned = join(dir,'legacy-baseline.json');
  const generator = join(dir,'generate.mjs');
  writeFileSync(pinned,'{"case":1}');
  writeFileSync(generator, "console.log(JSON.stringify({case:2}))");
  const run = (...args) => spawnSync(process.execPath, [file,...args], { cwd:root, encoding:'utf8' });
  assert.equal(run().status,1);
  const report = run('--report');
  assert.equal(report.status,0);
  assert.match(report.stdout,/differ/);
  writeFileSync(generator,'process.exit(3)');
  assert.notEqual(run('--report').status,0);
  assert.equal(read(pinned),'{"case":1}');
  assert.equal(JSON.parse(read('package.json')).scripts['test:baseline'], 'node '+file);
  assert.match(read('.github/workflows/etl.yml'),/node scripts\/ci\/legacy-check\.mjs --report >> etl\/out\/pr-body\.md/);
});

test('signed per-shot controls are independent bilingual fixtures', () => {
  const root = 'tests/fixtures/approved-copy';
  const files = readdirSync(root).filter(file => file.endsWith('.json'));
  assert.deepEqual(files.sort(), 'caiso de ercot fi gb ie it jp nem pjm pl ro'.split(' ').map(id=>id+'.json'));
  for (const file of files) {
    const { pages } = JSON.parse(read(join(root,file)));
    assert.ok(Object.keys(pages).length >= 12, file);
    for (const [id,fields] of Object.entries(pages)) {
      assert.ok(fields.Copy && fields.Question, id);
      for (const pair of Object.values(fields)) {
        assert.equal(pair.length,2,id);
        assert.ok(pair.every(s => typeof s==='string' && s.trim()),id);
      }
    }
  }
});

test('comparison output schema and rendered discussion table are enforceable offline', () => {
  execFileSync(process.platform==='win32'?'python':'python3',['-B','tests/test_comparison_contract.py'],{stdio:'pipe'});
});

test('deployment, baseline and resource boundaries remain explicit', () => {
  assert.equal(FREE_MINUTES,2000);
  assert.equal(JSON.parse(read('vercel.json')).git.deploymentEnabled, false);
  const ci=read('.github/workflows/ci.yml').split('\n').filter(l=>!l.trim().startsWith('#')).join('\n');
  const deploy=ci.slice(ci.indexOf('\n  deploy:'));
  const scan=deploy.search(/SCAN_DIR:\s*['"]?\.vercel\/output/);
  const publish=deploy.indexOf('node scripts/publish-production.mjs');
  assert.match(read('scripts/publish-production.mjs'), /cli\('deploy',\s*'--prebuilt',\s*'--prod'/);
  assert.ok(scan>=0 && publish>scan,'scan the actual prebuilt artifact before deploying');
  assert.match(deploy,/REQUIRE_OUTPUT:\s*['"]?1/);
  assert.match(ci, /npm run test:budget/);
  assert.match(ci, /npm run etl:verify/);
});
