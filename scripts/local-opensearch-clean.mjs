#!/usr/bin/env node

import { removeAllLocalSearchIndexes } from '../libs/backend-search/src/removeAllSearchIndexes.mjs';

await removeAllLocalSearchIndexes();
