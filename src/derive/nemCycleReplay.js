import { BASE_CYCLES_PER_DAY } from '../economics/cycleSensitivity.js';
import { ROUND_TRIP_EFFICIENCY } from '../governance/derivation.js';
import { completeTariffDays } from './networkValue.js';

export const SA1_REPLAY_DAYS = 128;
export const SA1_FORECAST_DAYS = 7;
export const SA1_HIGH_PRICE = 300;
const BLOCK_HOURS = 0.5;
const SLOTS_PER_BLOCK = 6;
const ENERGY_STEPS = 40;
const BLOCKS = 48;
const DAY_MS = 86_400_000;

/** Prepare half-hour blocks in NEM market time (AEST, UTC+10). */
export function sa1ReplayDays(series) {
  const days = completeTariffDays(series, 'Australia/Brisbane').slice(-SA1_REPLAY_DAYS - SA1_FORECAST_DAYS);
  if (days.length <= SA1_FORECAST_DAYS ||
    days.some((day, i) => i > 0 && Date.parse(day.date) - Date.parse(days[i - 1].date) !== DAY_MS)) return null;

  return days.map(({ date, points }) => ({
    date,
    blocks: Array.from({ length: BLOCKS }, (_, i) => {
      const prices = points.slice(i * SLOTS_PER_BLOCK, (i + 1) * SLOTS_PER_BLOCK).map(point => point.v);
      return { prices, mean: prices.reduce((sum, price) => sum + price, 0) / SLOTS_PER_BLOCK };
    }),
  }));
}

// Optimise the forecast in blocks. States record usable energy and discharged
// throughput, with the day opening and closing empty. Each transition can
// charge, discharge or idle. Restore the chosen path before scoring at actual
// prices. A zero-value trade can always be replaced with idling.
function schedule(prices, maxCharge, maxDischarge, dailySteps) {
  const stride = ENERGY_STEPS + 1;
  const size = (dailySteps + 1) * stride;
  let values = new Float64Array(size).fill(-Infinity);
  let next = new Float64Array(size);
  const history = [];

  values[0] = 0;
  for (const price of prices) {
    next.fill(-Infinity);
    const predecessors = new Int32Array(size);
    for (let index = 0; index < size; index++) {
      const value = values[index];
      if (!Number.isFinite(value)) continue;
      const stored = index % stride;
      const discharged = Math.floor(index / stride);
      const buy = Math.min(maxCharge, ENERGY_STEPS - stored);
      const sell = Math.min(maxDischarge, stored, dailySteps - discharged);

      for (let action = -buy; action <= sell; action++) {
        const destination = index + (action > 0 ? action * ENERGY_STEPS : -action);
        const score = value + price * (action < 0 ? action / ROUND_TRIP_EFFICIENCY : action);
        if (score > next[destination]) {
          next[destination] = score;
          predecessors[destination] = index;
        }
      }
    }
    history.push(predecessors);
    [values, next] = [next, values];
  }
  let best = 0;
  for (let i = stride; i < size; i += stride) {
    if (values[i] > values[best]) best = i;
  }
  return history.reverse().map(predecessors => {
    const previous = predecessors[best];
    const action = previous % stride - best % stride;
    best = previous;
    return action;
  }).reverse();
}

/** Walk forward using the mean price for each block over the preceding seven
 * days. Every scheduled half-hour is settled against its six observed prices.
 * AC export defines an EFC; import energy includes round-trip losses. */
export function replaySa1Cycles(days, {
  energyMWh, importMW, exportMW, cyclesPerDay = BASE_CYCLES_PER_DAY,
}) {
  if (!(days?.length > SA1_FORECAST_DAYS) || !Number.isFinite(energyMWh) || energyMWh <= 0 ||
    ![importMW, exportMW, cyclesPerDay].every(value => Number.isFinite(value) && value >= 0)) return null;

  const energyStep = energyMWh / ENERGY_STEPS;
  const maxCharge = Math.floor(importMW * BLOCK_HOURS * ROUND_TRIP_EFFICIENCY / energyStep + 1e-9);
  const maxDischarge = Math.floor(exportMW * BLOCK_HOURS / energyStep + 1e-9);
  // Half of the blocks at most can be matched charge/discharge pairs at the
  // faster power limit. This bounds the array size even for oversized inputs.
  const pairedSteps = maxCharge && maxDischarge
    ? Math.floor(BLOCKS / (1 / maxCharge + 1 / maxDischarge)) : 0;
  const dailySteps = Math.min(Math.floor(cyclesPerDay * ENERGY_STEPS + 1e-9), pairedSteps, BLOCKS * ENERGY_STEPS / 2);
  let exportedMWh = 0, receipts = 0, purchaseCost = 0, highReceipts = 0, highIntervals = 0;
  const scored = days.slice(SA1_FORECAST_DAYS);

  for (let i = 0; i < scored.length; i++) {
    const forecast = Array.from({ length: BLOCKS }, (_, block) => {
      let sum = 0;
      for (let d = i; d < i + SA1_FORECAST_DAYS; d++) sum += days[d].blocks[block].mean;
      return sum / SA1_FORECAST_DAYS;
    });
    const actions = schedule(forecast, maxCharge, maxDischarge, dailySteps);
    for (const [block, { prices }] of scored[i].blocks.entries()) {
      const energy = actions[block] * energyStep;
      if (energy > 0) exportedMWh += energy;
      for (const price of prices) {
        const high = price > SA1_HIGH_PRICE;
        if (high) highIntervals++;
        if (energy > 0) {
          const receipt = energy * price / SLOTS_PER_BLOCK;
          receipts += receipt;
          if (high) highReceipts += receipt;
        } else if (energy < 0) {
          purchaseCost += -energy * price / (ROUND_TRIP_EFFICIENCY * SLOTS_PER_BLOCK);
        }
      }
    }
  }

  return {
    days: scored.length, from: scored[0].date, to: scored.at(-1).date,
    actualCycles: exportedMWh / energyMWh / scored.length,
    grossMargin: receipts - purchaseCost,
    highIntervals, allIntervals: scored.length * BLOCKS * SLOTS_PER_BLOCK,
    highReceipts, receipts,
  };
}
