import { AiResourceTracker, getPreviousAiUsageRecord } from './ai';
import { getUsageRecord } from './common';
import { StorageTracker } from './storage';

const ai = new AiResourceTracker();
const storage = new StorageTracker();

export { getUsageRecord, getPreviousAiUsageRecord, ai, storage };
