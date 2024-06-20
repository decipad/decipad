import { once } from 'ramda';

export const isTesting = once(
  () =>
    typeof process !== 'undefined' &&
    process.env &&
    (process.env.JEST_WORKER_ID ??
      process.env.VITE_WORKER_ID ??
      process.env.VITE) != null
);
