import outlook from '../../marketOutlook/data/ro.js';
// Compatibility fields for readers of the former four-part core narrative.
export const CORE_STORYLINE = {
  conclusion: outlook.headline,
  revenue: outlook.summary,
  opportunity: outlook.demandOutlook,
  execution: outlook.investmentMeaning,
};
export const CORE_STORYLINE_TEXT = outlook.summary;
