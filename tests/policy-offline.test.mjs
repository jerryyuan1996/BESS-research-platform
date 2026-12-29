import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { authorizationProblems } from '../policy/authorization.mjs';
import { OFFLINE_EVALUATION } from './helpers/policy-fixture.mjs';

test('application and manual jobs have no paid model dependency or key lookup', () => {
  for (const name of ['package.json', 'package-lock.json', '.github/workflows/etl.yml',
    'agent/run.mjs', 'scripts/policy/evaluate-shadow.mjs', 'scripts/policy/research.mjs']){
    const source = readFileSync(new URL('../' + name, import.meta.url), 'utf8');
    assert.ok(!/anthropic|claude-|openai_api_key|policy_(?:evaluation|model)_api_key/i.test(source), name);
  }
});

test('offline evaluation fixtures cannot authorize external calls or publication', () => {
  const config = { ...OFFLINE_EVALUATION, validatedGoldCases: 12 };
  assert.deepEqual(authorizationProblems(config), []);
  for (const input of [{ provider: 'external' }, { publicationEnabled: true }, { priceSource: 'remote' }]){
    assert.ok(authorizationProblems({ ...config, ...input }).length);
  }
});

test('retired evaluation command stays disabled even with a leftover credential and arguments', () => {
  const command = fileURLToPath(new URL('../scripts/policy/evaluate-shadow.mjs', import.meta.url));
  const result = JSON.parse(execFileSync(process.execPath, [command, '--case', 'case-0', '--request', 'synthetic'],
    { encoding: 'utf8', env: { POLICY_EVALUATION_API_KEY: 'synthetic-not-a-credential' } }));
  assert.equal(result.status, 'disabled');
  assert.equal(result.canPublish, false);
  assert.equal(result.published, false);
  assert.equal(result.providerRequests, 0);
  assert.equal(result.tokenCountRequests, 0);
});
