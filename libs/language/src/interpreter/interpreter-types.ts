import DeciNumber from '@decipad/number';

export type ResultNumber = DeciNumber;
export type ResultString = string;
export type ResultBoolean = boolean;
export type ResultDate = bigint;
export type ResultRange =
  | [ResultNumber, ResultNumber]
  | [ResultDate, ResultDate];

interface ResultColumnArray<T> extends Array<T> {
  offset?: number;
}
export type ResultColumn = ResultColumnArray<OneResult>;
export type ResultRow = OneResult[];
export type ResultTable = ResultColumn[];
export type ResultUnknown = symbol;

export type OneResult =
  | ResultNumber
  | ResultString
  | ResultBoolean
  | ResultDate
  | ResultRange
  | ResultColumn
  | ResultRow
  | ResultTable
  | ResultUnknown;
