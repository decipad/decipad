import {
  convertToMultiplierUnit,
  TUnits,
  normalizeUnitsOf,
} from '@decipad/language';
import FFraction, { FractionLike } from '@decipad/fraction';
import { formatUnit } from './formatUnit';

const DECIMAL_PLACES_TEST_JUMP = 10;

const commatizeEveryThreeDigits = (digits: string): string => {
  const numLeadingDigits = digits.length % 3 || 3;

  const segments = [];

  if (numLeadingDigits > 0) {
    segments.push(digits.slice(0, numLeadingDigits));
  }

  for (let i = numLeadingDigits; i < digits.length; i += 3) {
    const threeDigits = digits.slice(i, i + 3);

    segments.push(',');
    segments.push(threeDigits);
  }

  return segments.join('');
};

const firstIndexOfNonZero = (n: string): number => {
  return n.split('').findIndex((c) => c !== '.' && c !== '0');
};

const roundIfNeeded = (f: FFraction, decimalPlaces: number): string => {
  let s = f.toString(decimalPlaces);
  const morePrecise = f.toString(decimalPlaces + 1);
  if (morePrecise !== s) {
    const nextNumber = Number(morePrecise[morePrecise.length - 1]);
    if (nextNumber >= 5) {
      const lastNumber = Number(s[s.length - 1]) + 1;
      s = s.slice(0, s.length - 1) + lastNumber;
    }
    return `${s}(...)`;
  }
  return s;
};

const formatFraction = (f: FFraction, decimalPlaces: number): string => {
  const s = f.toString(decimalPlaces);
  if (s === '0') {
    return s;
  }
  if (firstIndexOfNonZero(s) < 0) {
    return formatFraction(f, decimalPlaces + DECIMAL_PLACES_TEST_JUMP);
  }
  const decimalPart = s.split('.').pop() as string;
  if (decimalPart.length > decimalPlaces && decimalPart.includes('(')) {
    // There's a big repeating 0.(123456789) indicator
    // We remove the parens to force Fraction to un-repeat it, then round.
    const noParens = s.replace(/\((\d+)\)$/, '$1');
    return roundIfNeeded(new FFraction(noParens), decimalPlaces);
  }
  return roundIfNeeded(f, decimalPlaces);
};

export function formatNumber<TF extends FractionLike = FFraction>(
  locale: string,
  unit: TUnits<TF> | null | undefined,
  number: FractionLike,
  decimalPlaces = 5
): string {
  let fraction = new FFraction(number);
  if (unit) {
    const units = normalizeUnitsOf(unit);
    fraction = convertToMultiplierUnit(fraction, units);
  }
  const asString = formatFraction(fraction, decimalPlaces);

  // Numbers' toString isn't always formatted like [-]####.###
  const basicNumberMatch = asString.match(/^(-?)(\d+)(\.\d+)?$/);
  const unitPart = unit ? ` ${formatUnit(locale, unit, fraction)}` : '';
  if (basicNumberMatch != null) {
    const [, sign, integerPart, decimalPart = ''] = basicNumberMatch;

    const formattedIntegerPart =
      integerPart.length > 3
        ? commatizeEveryThreeDigits(integerPart)
        : integerPart;

    return `${sign}${formattedIntegerPart}${decimalPart} ${unitPart}`.trim();
  }

  return `${asString} ${unitPart}`.trim();
}
