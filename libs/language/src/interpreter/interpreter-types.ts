export type ResultDate = bigint;
export type ResultNumber = { d: bigint; n: bigint; s: bigint };
export type ResultRange = [ResultScalar, ResultScalar];
export type ResultTimeQuantity = [string, bigint][];

export type ResultScalar = bigint | boolean | string | ResultNumber | symbol;
export type ResultColumn = OneResult[];
export type ResultTable = OneResult[][];

export type OneResult =
  | ResultScalar
  | ResultColumn
  | ResultRange
  | ResultTimeQuantity
  | ResultTable;
