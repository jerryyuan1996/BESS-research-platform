import assert from 'node:assert/strict';

// CAISO's 2026 Summer Assessment Appendix, footnote 5, distinguishes qualifying
// capacity from the MW deliverable to the network. Preserve the legacy glossary
// contract for every other bilingual term and verify this correction exactly.
export function beforeCurrentCaisoGlossary(glossary) {
  const index = glossary.findIndex(([english]) => english.startsWith('Net Qualifying Capacity (NQC)'));
  assert.notEqual(index, -1, 'CAISO glossary includes the NQC definition');
  assert.deepEqual(glossary[index], [
    'Net Qualifying Capacity (NQC) — qualifying MW adjusted for deliverability',
    '净合格容量（NQC） — 可认可容量经送出能力调整后的MW',
  ]);
  return glossary.map((term, i) => i === index ? [
    'Net Qualifying Capacity (NQC) — tested on four-hour sustained output',
    '净合格容量（NQC） — 按四小时持续出力测定',
  ] : term);
}
