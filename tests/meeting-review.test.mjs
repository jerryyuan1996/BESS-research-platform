import test from 'node:test';
import assert from 'node:assert/strict';
import { PROJECT_EVIDENCE_GATES as gates, projectEvidenceStatus, openProjectGates } from '../src/comparison/projectEvidence.js';
import { reviewMeeting, discussionIssues } from '../deliverables/_comparison_system/compare-bess-project/scripts/meeting.mjs';

const ids = gates.map(g => g.id);
const provided = Object.freeze({status:'provided', sourceRef:'internal ref'});
const brief = {
  decision: 'Keep the case provisional.',
  nextAction: 'Review the revenue contract.',
  questions: ['Who bears losses from delayed grid access?'],
};

test('only own evidence, status and reference properties resolve a project gate', () => {
  const inherited = Object.create(Object.fromEntries(ids.map(id => [id, provided])));
  const nested = Object.create(provided);
  const mixed = Object.freeze({
    connection: Object.assign(Object.create({...provided}), {status:'provided'}),
    land: Object.assign(Object.create({...provided}), {sourceRef:'x'}),
    warranty: nested, permits: {status:'provided', sourceRef:' \t '},
    finance: {status:'provided', sourceRef:42}, epc:null,
  });
  for (const input of [null, inherited, mixed, Object.create(null)]) {
    const rows = projectEvidenceStatus(input);
    assert.deepEqual(rows.filter(r=>r.status==='unresolved').map(r=>r.id), ids);
    assert.ok(!JSON.stringify(rows).includes('internal ref'));
  }
  const getter = Object.create({get connection(){throw new Error('unexpected read');}});
  assert.equal(openProjectGates(getter).length, ids.length);
});

test('the decision leads, the next action follows and counts come from the current gate set', () => {
  const full = Object.freeze(Object.fromEntries(ids.map(id => [id, provided])));
  const partial = Object.freeze({land:provided,connection:{status:'not-applicable',sourceRef:'rationale'},misc:provided});
  for (const [evidence,expected] of [[undefined,ids],[partial,ids.filter(id=>!['connection','land'].includes(id))],[full,[]]]) {
    const report = reviewMeeting({...brief,evidence});
    assert.deepEqual(report.open,expected);
    assert.ok(report.summary.startsWith(brief.decision+' '+brief.nextAction+' '+expected.length+' of '+ids.length+' unresolved.'));
    assert.ok(!JSON.stringify(report).includes('internal ref'));
    assert.deepEqual(report.issues,[]);
  }
  assert.throws(()=>reviewMeeting({...brief,decision:'8 checks remain.'}),/decision/);
  assert.throws(()=>reviewMeeting({...brief,nextAction:' '}),/action/);
});

test('a newly registered gate needs no parallel topic map', () => {
  gates.unshift({id:'synthetic',label:['New evidence category','新增证据']});
  try {
    const report=reviewMeeting(brief);
    assert.equal(report.open[0],'synthetic');
    assert.ok(report.summary.endsWith('New evidence category'));
    assert.deepEqual(report.open,['synthetic',...ids]);
  } finally { gates.shift(); }
});

test('first-round lint distinguishes downside allocation from generic downside or payment questions', () => {
  assert.deepEqual(discussionIssues(['What protects investors from losses?','Who pays for storage services?']),['missing-downside-allocation']);
  assert.deepEqual(discussionIssues([{question:'How would partners share underperformance risk?'}]),[]);
  assert.deepEqual(discussionIssues(['谁承担电池更换费用？']),[]);
  assert.deepEqual(discussionIssues(['How would the project manage delays?']),['missing-downside-allocation']);
});
