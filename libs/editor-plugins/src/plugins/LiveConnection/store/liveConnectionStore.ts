import { LiveConnectionElement } from '@decipad/editor-types';
import { Result } from '@decipad/computer';
import { create, useStore } from 'zustand';

export interface StoreResult {
  loading?: boolean;
  result?: Result.Result;
  rawResult?: Record<string, unknown> | string;
  error?: Error;
}

const store = create(() => new WeakMap<LiveConnectionElement, StoreResult>());

export const useLiveConnectionStore = () => useStore(store);
