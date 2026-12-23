import test from 'node:test';
import assert from 'node:assert/strict';
import { CAISO_EVIDENCE as CA, CAISO_DAY as DAY, CAISO_RECORDS as RECORDS } from '../src/markets/caiso/data/storyEvidence.js';
import { HOME_BRIEFING as briefing } from '../src/briefing/homeData.js';
import { opportunities, CALLS, returnPct } from '../src/experience/model.js';
import { marginText } from '../src/experience/decision.js';
import { playTitle } from '../src/governance/playTitle.js';
import { storyValues as japan, datePair } from '../src/markets/jp/storyBindings.js';
import { watchedTrigger } from '../src/markets/nem/storyBindings.js';
import { WATCHED_TRIGGERS, watchedEvents, nextPublishedAuction } from '../src/markets/pjm/storyBindings.js';
import { PJM_STORY_EVIDENCE as PJM } from './helpers/pjm-story-evidence.js';
import { PL_RULES, PL_GRANT, PL_STORY_EVIDENCE } from '../src/markets/pl/data/capacityAuctions.js';
import { RO_STORY_META, RO_GRANT_RULES } from '../src/markets/ro/data/storyEvidence.js';
import { byId } from '../src/markets/registry.js';
import { runBaseCase } from '../src/comparison/engine.js';

test('California preserves source precision and never computes unapproved allocation or observed profiles', () => {
  assert.deepEqual([CA.fleet2020AsOf,CA.fleetDec2024AsOf,CA.fleetEnd2025AsOf],['2020','2024-12','2025-12']);
  assert.deepEqual([CA.mtrMinContractYears,CA.qcBasisHours,CA.sodHours,CA.ldesThresholdHours],[10,4,24,8]);
  for (const k of ['foldbackCutMW','foldbackCutFraction','postFoldbackQualifyingMW','assetContractPricePerKWMonth',
    'assetContractMW','assetContractYears','observedRaPricePerKWMonth','fleetAverageDurationHours']) {
    assert.equal(CA[k],null,k);
    assert.equal(RECORDS[k].status,'missing',k);
  }
  assert.equal(DAY.publicationStatus,'blocked');
  assert.deepEqual(DAY.sourceFiles,[]);
  for(const key of ['highest2025NetLoadHours','calculationReviewedOn','actualIntervals','missingIntervals','clockAudit']) {
    assert.equal(DAY[key],null,key);
  }
  assert.ok(Object.values(DAY.profiles).length);
  for(const profile of Object.values(DAY.profiles)) assert.ok(Object.values(profile).every(v=>v===null));
});

test('regional actions and triggers follow briefing identity and missing triggers have no surrogate', () => {
  const rows=opportunities('infraFund');
  const jp=rows.filter(r=>r.id.startsWith('jp_'));
  assert.equal(jp.length,3);
  const ui={CALLS,returnPct,marginText,playTitle};
  for(const row of jp) {
    const v=japan(row,ui);
    assert.deepEqual(v.nextAction,row.play.action.text);
    assert.deepEqual(v.triggerDate,datePair(briefing.triggers[row.next].expected));
    const missing=japan({...row,next:'missing-trigger',play:{...row.play,action:null}},ui);
    assert.equal(missing.nextAction,null);
    assert.equal(missing.triggerDate,null);
  }
  const nem=rows.find(r=>r.id==='nem');
  assert.equal(watchedTrigger(nem),briefing.triggers[nem.next]);
  assert.equal(watchedTrigger({...nem,next:'missing-trigger'}),null);
  assert.ok(WATCHED_TRIGGERS.length && WATCHED_TRIGGERS.every(id=>id.startsWith('pjm-') && briefing.triggers[id]));
  assert.deepEqual(watchedEvents(),WATCHED_TRIGGERS.map(id=>briefing.triggers[id]));
});

test('PJM has an approximate footprint, separate auction and delivery dates, and no inferred comparison bars', () => {
  assert.equal(PJM.footprint.approximate,true);
  assert.ok(PJM.footprint.admin1Source && PJM.footprint.servedStateIds.length);
  assert.equal(PJM.queue.storageNameplateMW,60000);
  assert.equal(PJM.pricePublication.status,'rights-unresolved');
  const y=PJM.years['2029-30'];
  assert.equal(nextPublishedAuction(4).deliveryYear,y.deliveryYear);
  assert.ok(y.ratingPostedDate<y.auctionWindowOpens && y.auctionWindowOpens<y.auctionWindowCloses &&
    y.auctionWindowCloses<y.resultsPostedDate && y.resultsPostedDate<y.deliveryStart && y.deliveryStart<y.deliveryEnd);
  for(const row of Object.values(PJM.years)) {
    for (const k of ['clearingPriceUSDPerUCAPMWDay','comparisonRequirementUCAPMW','comparisonClearedUCAPMW','comparisonBasis']) {
      assert.equal(row[k],null,k);
    }
  }
});

test('Polish settlement units and aggregate awards cannot supply project cash or coordinates', () => {
  const r=PL_RULES,g=PL_GRANT;
  assert.deepEqual([r.additionalPeriodMonths,r.capacitySettlementMonths,r.newBaseYears,r.lowEmissionExtraYears,r.newMaxYears],[3,1,15,2,17]);
  assert.equal(Math.round(10000*Number(g.recommendedPLN)/Number(g.correspondingCostPLN)),3734);
  assert.deepEqual([g.individualAwardPLN,g.cashReceivedPLN,g.transferVerified],[null,null,null]);
  assert.doesNotMatch(JSON.stringify(PL_STORY_EVIDENCE),/"(?:coordinates|latitude|longitude|lat|lon|projectId|projectName)":/i);
});

test('Romanian grant evidence stays gated and capital aid never creates a revenue guarantee', () => {
  assert.equal(RO_STORY_META.review,'ro-grant-status-review');
  assert.deepEqual([RO_GRANT_RULES.commissionWithinMonths,RO_GRANT_RULES.operateAtLeastYears],[null,null]);
  const ro=byId('ro'), c=ro.comparison;
  const withGrant=runBaseCase(ro,5);
  const without=runBaseCase({...ro,comparison:{...c,economics:{...c.economics,grantPct:0}}},5);
  assert.ok(withGrant.grant>0);
  assert.equal(without.grant,0);
  assert.equal(withGrant.securedYears,0);
  assert.deepEqual(withGrant.eb,without.eb);
  assert.ok(withGrant.irrHold>without.irrHold);
});
