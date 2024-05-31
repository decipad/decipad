import type { Unit } from '@decipad/language-interfaces';
import type DeciNumber from '@decipad/number';

export type Converter = (n: DeciNumber) => DeciNumber;
export type ExpandUnitResult = [Unit[], Converter];
export type ExpandUnitResultWithNullableUnits = [
  Unit[] | undefined | null,
  Converter
];

export * from './expand-units';
export * from './contract-units';
