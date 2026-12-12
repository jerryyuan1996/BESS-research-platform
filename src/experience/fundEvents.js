// A factual update to the public calendar. Preserve both the signed record and any later outcome.
export function currentEvent(t) {
  if (t.id !== 'fi-grid-priority-bill' || t.outcome) return t;
  return { ...t, label:['Grid priority bill submitted to Parliament','并网优先法案已提交议会'],
    outcome: {on:'2026-12-10', text:['The bill is under review. Verify the operator’s written queue position.', '法案仍在审议中。请向电网运营商核实书面排位。']} };
}
