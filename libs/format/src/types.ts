import { Units } from '@decipad/language';

export interface DisplayNumberMultiplier {
  type: 'multiplier';
  args: string;
  // make type of formatUnit.ts
  // if it's more than 3 digits off max,min bounds
  // default to scientific notation
}

export interface DisplayNumberIntegerPart {
  type: 'int';
  args: number;
}

export interface DisplayNumberDecimalPart {
  type: 'dec';
  args: number;
}

export interface DisplayNumberThouSeparator {
  type: 'separator';
  args: '.' | ',';
}

export interface DisplayNumberUnit {
  type: 'units';
  args: Units;
}

export interface DisplayNumberSpace {
  type: 'whitespace';
  args: ' ';
}

export interface DisplayNumberDecSeparator {
  type: 'decimalseparator';
  args: '.' | ',';
}

export interface DisplayNumberSignal {
  type: 'signal';
  args: '+' | '-';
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
