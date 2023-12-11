import { PromiseOrType } from '@decipad/utils';
import type { Value } from '@decipad/language-types';
import { Type } from '../Type';

export type DimensionId = string | number;

export type OperationFunction = (
  values: Value.Value[]
) => PromiseOrType<Value.Value>;

export interface ContextUtils {
  retrieveIndexByName: (indexName: string) => Type | null;
}
