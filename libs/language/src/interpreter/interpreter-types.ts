import DeciNumber from '@decipad/number';
import { ExternalValue } from '../value';

export type ResultNumber = DeciNumber;
export type ResultString = string;
export type ResultBoolean = boolean;
export type ResultDate = bigint;
export type ResultRange =
  | [ResultNumber, ResultNumber]
  | [ResultDate, ResultDate];
export type ResultColumn = OneResult[];
export type ResultRow = OneResult[];
export type ResultTable = OneResult[][];
export type ResultUnknown = symbol;
export type ResultExternal = ExternalValue;

export type OneResult =
  | ResultNumber
  | ResultString
  | ResultBoolean
  | ResultDate
  | ResultRange
  | ResultColumn
  | ResultRow
  | ResultTable
  | ResultUnknown
  | ResultExternal;
