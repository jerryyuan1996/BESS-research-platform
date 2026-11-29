export const BASE_CYCLES_PER_DAY = 1.5;

/** One EFC is one usable MWh of export per usable MWh of storage. Inputs
 * describe an illustrative daily operating envelope at the AC meter. */
export function cycleSensitivity({
  targetCycles, usableMWh, importMW, exportMW, chargeHours, dischargeHours,
  roundTripEfficiency, contractLimit, warrantyLimit, availability, marginPerMWh,
}) {
  const importMWh = importMW * chargeHours * roundTripEfficiency;
  const exportMWh = exportMW * dischargeHours;
  // Even with overlapping windows the asset can only run in one direction.
  const exportsPerHour = importMW > 0 && exportMW > 0
    ? 1 / (1 / (importMW * roundTripEfficiency) + 1 / exportMW) : 0;
  const limit = Math.min(importMWh, exportMWh, exportsPerHour * 24) / usableMWh;
  const cyclesPerDay = Math.min(targetCycles, limit, contractLimit ?? Infinity, warrantyLimit ?? Infinity);
  const annualDischargeMWh = cyclesPerDay * usableMWh * 365 * availability;
  return {
    cyclesPerDay,
    annualDischargeMWh,
    annualVariableMargin: Number.isFinite(marginPerMWh) ? annualDischargeMWh * marginPerMWh : null,
  };
}
