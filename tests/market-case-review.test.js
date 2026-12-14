import test from 'node:test';
import assert from 'node:assert/strict';
import { returnCheck, sourceGroup } from '../src/experience/caseReview.js';
import { markets } from '../src/markets/registry.js';

test('market stress uses a common scale centred on the all-equity target, including losses', () => {
	const [base, downside] = returnCheck({
		holdIRR: 0.125, bearHoldIRR: -0.0625, test: { target: 0.0625, leveredTarget: 0.1 },
	});
	assert.equal(base.gap, 0.0625);
	assert.equal(downside.gap, -0.125);
	assert.equal(base.width, 25);
	assert.equal(downside.width, 50);
});

test('missing and exactly at target have distinct meanings', () => {
	assert.equal(returnCheck(null), null);
	assert.equal(returnCheck({ holdIRR: 0, test: {} }), null);
	assert.equal(returnCheck({ holdIRR: null, test: { target: 0.05 } }), null);
	const [base, missing] = returnCheck({ holdIRR: 0.1, bearHoldIRR: null, test: { target: 0.1 } });
	assert.deepEqual(base, { gap: 0, width: 0 });
	assert.equal(missing, null);
});

test('drafts and review gaps never read as final public evidence', () => {
	const final = { verification: 'verified', publication: 'final', authority: 'official', availability: 'public' };
	assert.equal(sourceGroup(final), 'official');
	assert.equal(sourceGroup({ ...final, authority: 'third-party' }), 'other');
	assert.equal(sourceGroup({ ...final, publication: 'consultation' }), 'draft');
	assert.equal(sourceGroup({ ...final, publication: 'draft' }), 'draft');
	assert.equal(sourceGroup({ ...final, availability: 'restricted' }), 'check');
	assert.equal(sourceGroup({ ...final, verification: 'requires-reverification' }), 'check');
	assert.equal(sourceGroup(), 'check');
	for (const market of markets) {
		const links = Object.values(market.sources).filter((source) => /^https?:/.test(source.url || ''));
		for (const { provenance } of links) {
			if (sourceGroup(provenance) === 'official') {
				for (const [field, expected] of Object.entries(final)) {
					assert.equal(provenance[field], expected, market.manifest.id);
				}
			}
		}
	}
});
