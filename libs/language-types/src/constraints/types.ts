// eslint-disable-next-line no-restricted-imports
import DeciNumber from '@decipad/number';
import { inf, minusInf } from './consts';
import { Domain } from './Domain';

export type Infinity = typeof inf | typeof minusInf;

export type LogicNumber = DeciNumber | Infinity;

export type Val = Domain | LogicNumber;

export interface ToStringable {
  toString: () => string;
}
