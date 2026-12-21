// New storage only, delivery 2028. Annex 4, Table 11, pp. 32–33.
export const ratingUrl = 'https://www.mase.gov.it/portale/documents/d/guest/all_4_dtf_2-pdf';
export const zoneGroups = [
  ['north', ['North and Centre-North', '北部与中北部']],
  ['centreSouth', ['Centre-South', '中南部']],
  ['south', ['South and Calabria', '南部与卡拉布里亚']],
  ['islands', ['Sicily and Sardinia', '西西里与撒丁岛']],
];
/* Hand transcription, Annex 4 Table 11, printed/PDF p. 33. Percentages
   converted to shares by dividing by 100; no interpolation or extrapolation. */
export const ratingRows = [
  [1,11,13,7,7], [2,21,26,13,13], [3,30,39,17,17], [4,40,51,21,21],
  [5,44,58,24,24], [6,49,64,26,27], [7,52,68,28,30], [8,55,71,29,33],
];


export function newStorageFactor(zone, hours) {
  const row = ratingRows.find(([duration]) => duration === hours);
  const index = zoneGroups.findIndex(([group]) => group === zone);
  return row && index >= 0 ? row[index + 1] / 100 : null;
}
