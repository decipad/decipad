import { FC } from 'react';
import { css } from '@emotion/react';
import { stringifyUnits, deserializeUnit } from '@decipad/language';
import Fraction from '@decipad/fraction';
import { CodeResultProps } from '../../types';

const commaStyles = css({
  userSelect: 'none',
});

const DEFAULT_DECIMAL_PRECISION = 8;

const commatizeEveryThreeDigits = (digits: string) => {
  const numLeadingDigits = digits.length % 3 || 3;

  const segments = [];

  if (numLeadingDigits > 0) {
    segments.push(digits.slice(0, numLeadingDigits));
  }

  for (let i = numLeadingDigits; i < digits.length; i += 3) {
    const threeDigits = digits.slice(i, i + 3);

    segments.push(
      <span key={i} css={commaStyles}>
        ,
      </span>
    );
    segments.push(threeDigits);
  }

  return segments;
};

const firstIndexOfNonZero = (n: string): number => {
  return n.split('').findIndex((c) => c !== '.' && c !== '0');
};

const removeFpArtifacts = (decimalPart: string) => {
  if (decimalPart.length > 8) {
    const firstNonZeroIndex = firstIndexOfNonZero(decimalPart);
    const decimalPrecision =
      firstNonZeroIndex < 0
        ? DEFAULT_DECIMAL_PRECISION
        : Math.max(DEFAULT_DECIMAL_PRECISION, firstNonZeroIndex);
    const rounded = Number(`0${decimalPart}`).toFixed(
      Math.min(decimalPrecision)
    );

    const [, digits, zeroes] = rounded.match(/0\.(\d+?)(0+)$/) ?? [];
    if (digits && zeroes) {
      return `.${digits}`;
    }
  }

  return decimalPart;
};

const toString = (f: Fraction, decimalPlaces = 15): string => {
  const s = f.toString(decimalPlaces);
  if (s === '0') {
    return s;
  }
  if (firstIndexOfNonZero(s) < 0) {
    return toString(f, decimalPlaces + 1);
  }
  return s;
};

export const NumberResult = ({
  type,
  value,
}: CodeResultProps<'number'>): ReturnType<FC> => {
  const fraction = new Fraction(value);
  const asString = toString(fraction);

  // Numbers' toString isn't always formatted like [-]####.###
  const basicNumberMatch = asString.match(/^(-?)(\d+)(\.\d+)?$/);
  const unitPart = type.unit
    ? ` ${stringifyUnits(deserializeUnit(type.unit), fraction)}`
    : '';
  if (basicNumberMatch != null) {
    const [, sign, integerPart, decimalPart] = basicNumberMatch;

    const formattedIntegerPart =
      integerPart.length > 3
        ? commatizeEveryThreeDigits(integerPart)
        : integerPart;

    return (
      <span>
        {sign}
        {formattedIntegerPart}
        {decimalPart && removeFpArtifacts(decimalPart)}
        {unitPart}
      </span>
    );
  }

  return <span>{[asString, unitPart].filter(Boolean).join(' ')}</span>;
};
