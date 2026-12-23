import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { openProjectGates, PROJECT_EVIDENCE_GATES } from '../../../../src/comparison/projectEvidence.js';

const allocation = /\bwho (?:\w+ ){0,3}(?:absorb|bear|fund|pay|cover|take|carry|carrie|face|own|assume|shoulder|lose|make)\w*\b|\b(?:share|split|allocat\w*|distribut\w*|divid\w*)\b|谁.{0,8}(?:承担|负担|支付|承受)|(?:如何|怎样)分[配担摊]/iu;
const downside = /\b(?:risk|cost|expense|overrun|delay|loss|shortfall|downside|underperform|fail|damage|drop|miss|default|replace|revenue gap|penalt|curtail|outage|less|below)\w*\b|风险|费用|成本|超支|延误|损失|损耗|下行|违约|缺口|不足|损害|下降/iu;

export function discussionIssues(questions) {
  const texts = Array.isArray(questions) ? questions.map(q => q?.question ?? q) : [];
  return texts.some(text => typeof text === 'string' && allocation.test(text) && downside.test(text))
    ? [] : ['missing-downside-allocation'];
}

/**
 * @param {{evidence?:object, decision:string, nextAction:string, questions:(string|{question:string})[]}} input
 */
export function reviewMeeting({evidence, decision, nextAction, questions}) {
  for (const field of [decision, nextAction]) {
    if (typeof field !== 'string' || !field.trim()) throw new TypeError('Missing decision or action');
  }
  if (/^(?:\d|(?:no|all|zero|one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:of|items?|checks?|gates?|issues?|gaps?)\b)/i.test(decision.trim()))
    throw new Error('Expected a decision before the evidence count');
  const gaps = openProjectGates(evidence);
  const count = gaps.length + ' of ' + PROJECT_EVIDENCE_GATES.length + ' unresolved.';
  return {
    open: gaps.map(g => g.id),
    summary: [decision.trim(), nextAction.trim(), count, ...(gaps.length ? [gaps[0].label[0]] : [])].join(' '),
    issues: discussionIssues(questions),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = reviewMeeting(JSON.parse(readFileSync(process.argv[2] ?? 0, 'utf8')));
  console.log(JSON.stringify(report));
  if (report.issues.length) process.exitCode = 1;
}
