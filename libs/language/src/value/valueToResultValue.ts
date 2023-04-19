import { OneResult } from '../result';
import { Value } from './types';

export const valueToResultValue = (value: Value): OneResult => value.getData();
