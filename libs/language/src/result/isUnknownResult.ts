import { OneResult, Unknown } from '.';

export const isUnknownResult = (result: OneResult): boolean =>
  result === Unknown;
