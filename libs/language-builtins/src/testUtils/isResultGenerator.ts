// eslint-disable-next-line no-restricted-imports
import type { Result } from '@decipad/language-types';

export const isResultGenerator = (
  v: Result.OneResult
): v is Result.ResultGenerator => typeof v === 'function';
