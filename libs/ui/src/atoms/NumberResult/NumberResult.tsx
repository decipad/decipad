import { FC } from 'react';
import { css } from '@emotion/react';
import {
  stringifyUnits,
  deserializeUnit,
  convertToMultiplierUnit,
} from '@decipad/language';
import Fraction from '@decipad/fraction';
import { CodeResultProps } from '../../types';

const commaStyles = css({
  userSelect: 'none',
});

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

export const NumberResult = ({
  type,
  value,
}: CodeResultProps<'number'>): ReturnType<FC> => {
  let fraction = new Fraction(value);
  if (type.unit) {
    fraction = convertToMultiplierUnit(fraction, type.unit);
  }
  const asString = fraction.toString();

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
        {decimalPart}
        {unitPart}
      </span>
    );
  }

  return <span>{[asString, unitPart].filter(Boolean).join(' ')}</span>;
};
