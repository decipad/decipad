import { transform } from '@decipad/generator-utils';
import { OneResult } from '../result';
import { Value } from '../value';

export const valueToResultGenerator = transform(
  (val: Value): OneResult => val.getData()
);
