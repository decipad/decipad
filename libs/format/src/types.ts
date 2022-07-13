export interface DisplayNumberMultiplier {
  type: 'multiplier';
  value: string;
  // make type of formatUnit.ts
  // if it's more than 3 digits off max,min bounds
  // default to scientific notation
}

export interface DisplayNumberIntegerPart {
  type: 'int';
  value: number;
}

export interface DisplayNumberDecimalPart {
  type: 'dec';
  value: number;
}

export interface DisplayNumberThouSeparator {
  type: 'separator';
  value: '.' | ',';
}

export interface DisplayNumberUnit {
  type: 'unit';
  value: string;
}

export interface DisplayNumberSpace {
  type: 'whitespace';
  value: ' ';
}

export interface DisplayNumberDecSeparator {
  type: 'decimalseparator';
  value: '.' | ',';
}

export interface DisplayNumberSignal {
  type: 'signal';
  value: '+' | '-';
}

export type DisplayNumberToken =
  | DisplayNumberSignal
  | DisplayNumberDecimalPart
  | DisplayNumberIntegerPart
  | DisplayNumberMultiplier
  | DisplayNumberSpace
  | DisplayNumberThouSeparator
  | DisplayNumberUnit
  | DisplayNumberDecSeparator;

export type DisplayNumber = Array<DisplayNumberToken>;
