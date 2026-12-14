// The static geometry is an unchanged, attributed snapshot. A mapped way can
// precede commissioning, and an individual voltage tag can be wrong. Check
// the raw part counts first, then apply the same exclusions in both renderers.
// Reviewed 2026-12-14. Public references are attached to the map in gridReview.js.
export function displayTransmission(market, line) {
  if (market === 'de' && line.kv === 525) {
    // Keep the operating NordLink. Exclude specific projects in development.
    return !/^(?:S(?:ü|ue)d(?:Ost)?link(?:\+|\b)|BEI-Interkonnektor Bornholm-Deutschland)/iu.test(line.name || '');
  }
  if (market === 'it' && line.kv === 500) {
    // Published records show lower voltages. Do not infer a replacement
    // voltage or move these segments into a different band.
    return !/^Arsiero (Caldonazzo|Asiago)$/i.test(line.name || '');
  }
  return true;
}
