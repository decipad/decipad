import DeciNumber from '@decipad/number';

export type ResultNumber = DeciNumber;
export type ResultString = string;
export type ResultBoolean = boolean;
export type ResultDate = bigint | undefined;
export type ResultRange = [ResultNumber, ResultNumber] | [bigint, bigint];
export type ResultColumn = AsyncGenerator<OneResult>;
export type ResultRow = AsyncGenerator<OneResult>;
export type ResultTable = Array<ResultColumn>;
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
