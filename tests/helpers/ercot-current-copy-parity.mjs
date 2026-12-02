import assert from 'node:assert/strict';

// ERCOT retired the old adder when RTC+B began on 5 December 2025.
// Reverse only that verified bilingual edit for the original glossary hash.
export function beforeCurrentErcotGlossary(glossary) {
  const index = glossary.findIndex(([english]) => english.startsWith('Operating Reserve Demand Curve (ORDC)'));
  assert.notEqual(index, -1, 'ERCOT glossary includes the original ORDC entry');
  assert.deepEqual(glossary[index], [
    'Operating Reserve Demand Curve (ORDC) — former scarcity adder, replaced by product-specific Ancillary Service Demand Curves under RTC+B',
    '运行备用需求曲线（ORDC） — 原实时稀缺加价，RTC+B上线后由分产品辅助服务需求曲线取代',
  ]);
  return glossary.map((term, i) => i === index ? [
    'Operating Reserve Demand Curve (ORDC) — how ERCOT prices scarcity',
    '运行备用需求曲线（ORDC） — ERCOT的稀缺定价方式',
  ] : term);
}
