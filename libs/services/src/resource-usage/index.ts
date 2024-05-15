import { AiResourceTracker, getPreviousAiUsageRecord, getAiTokens } from './ai';
import { getUsageRecord, resetQueryCount } from './common';
import { QueriesResourceTracker } from './queries';
import { StorageTracker } from './storage';

const ai = new AiResourceTracker();
const storage = new StorageTracker();
const queries = new QueriesResourceTracker();

export {
  getUsageRecord,
  getPreviousAiUsageRecord,
  getAiTokens,
  ai,
  storage,
  queries,
  resetQueryCount,
};
