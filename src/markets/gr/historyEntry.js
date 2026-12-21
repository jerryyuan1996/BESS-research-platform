import { researchHistory } from './history.js';
import { HISTORY_DATA as M } from './historyData.js';
import { SRC } from './sources.js';

export const readHistory = () => ({
  ...researchHistory({ M, SRC }), dataDate: M.dataDate, dataVersion: M.modelVersion,
});
