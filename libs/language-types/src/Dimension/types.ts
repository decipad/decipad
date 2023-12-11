import { PromiseOrType } from '@decipad/utils';
import type { Value } from '@decipad/language-types';

export type DimensionId = string | number;

export type OperationFunction = (
  values: Value.Value[]
) => PromiseOrType<Value.Value>;
