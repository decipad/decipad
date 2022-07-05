export interface DisplayNumberMultiplier {
  type: 'multiplier';
  n: string; // make type of formatUnit.ts
  // if it's more than 3 digits off max,min bounds
  // default to scientific notation
}

export interface DisplayNumberIntegerPart {
  type: 'int';
  n: bigint;
}

export interface DisplayNumberDecimalPart {
  type: 'dec';
  n: bigint;
}

export interface DisplayNumberThouSeparator {
  type: 'separator';
  n: string;
}

export interface DisplayNumberUnit {
  type: 'unit';
  n: string;
}

export interface DisplayNumberSpace {
  type: 'whitespace';
}

export interface DisplayNumberDecSeparator {
  type: 'decimalseparator';
  n: string;
}

export interface DisplayNumberSignal {
  type: 'signal';
  signal: '+' | '-';
}

export type DisplayNumberToken =
  | DisplayNumberSignal
  | DisplayNumberSignal
  | DisplayNumberDecimalPart
  | DisplayNumberIntegerPart
  | DisplayNumberMultiplier
  | DisplayNumberSpace
  | DisplayNumberThouSeparator
  | DisplayNumberUnit
  | DisplayNumberDecSeparator;

export type DisplayNumber = Array<DisplayNumberToken>;
