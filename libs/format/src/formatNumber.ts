import FFraction, { FractionLike } from '@decipad/fraction';
import {
  convertToMultiplierUnit,
  normalizeUnitsOf,
  TUnits,
} from '@decipad/language';
import {
  formatCurrency,
  formatCurrencyAsObject,
  isCurrency,
} from './formatCurrency';
import { formatUnit } from './formatUnit';
import {
  DisplayNumber,
  DisplayNumberDecimalPart,
  DisplayNumberDecSeparator,
  DisplayNumberIntegerPart,
  DisplayNumberSignal,
  DisplayNumberThouSeparator,
} from './types';

const DECIMAL_PLACES_TEST_JUMP = 10;

const commatizeEveryThreeDigits = (
  digits: string,
  thousandsSep = ','
): DisplayNumber => {
  const numLeadingDigits = digits.length % 3 || 3;

  const segments = [];

  if (numLeadingDigits > 0) {
    segments.push({
      type: 'int',
      args: +digits.slice(0, numLeadingDigits),
    } as DisplayNumberIntegerPart);
  }

  for (let i = numLeadingDigits; i < digits.length; i += 3) {
    const threeDigits = digits.slice(i, i + 3);

    segments.push({
      type: 'separator',
      args: thousandsSep,
    } as DisplayNumberThouSeparator);
    segments.push({
      type: 'int',
      args: +threeDigits,
    } as DisplayNumberIntegerPart);
  }

  return segments;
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
    return `${s}…`;
  }
  return s;
};

// When there's a big repeating 0.(123456789) indicator
// We remove the parens to force Fraction to un-repeat it, then round.
function formatInfinitelyRepeating(
  integerPart: string,
  dirtyDecimalPart: string,
  decimalPlaces: number
) {
  let decimalPart: string;

  const insideParensDecimalPart = dirtyDecimalPart.match(/\((\d+)\)$/);
  if (insideParensDecimalPart) {
    const parensIndex = dirtyDecimalPart.indexOf(
      `(${insideParensDecimalPart[1]})`
    );
    decimalPart = dirtyDecimalPart.slice(0, parensIndex);
    while (decimalPart.length < decimalPlaces + 1) {
      decimalPart += insideParensDecimalPart[1];
    }
  } else {
    decimalPart = dirtyDecimalPart;
  }

  const backToTheOven = `${integerPart}.${decimalPart}`;
  return roundIfNeeded(
    new FFraction(backToTheOven).round(decimalPlaces + 1),
    decimalPlaces
  );
}

const formatFraction = (
  locale: string,
  f: FFraction,
  decimalPlaces: number
): string => {
  const s = f.toString(decimalPlaces);
  if (s === '0') {
    return s;
  }

  if (firstIndexOfNonZero(s) < 0) {
    return formatFraction(locale, f, decimalPlaces + DECIMAL_PLACES_TEST_JUMP);
  }

  const parts = s.split('.');
  if (parts[1] && parts[1].includes('(')) {
    return formatInfinitelyRepeating(parts[0], parts[1], decimalPlaces);
  }
  return roundIfNeeded(f, decimalPlaces);
};

const removeExtraSpaces = (s: string) => {
  const result = s.replaceAll('  ', ' ').trim();
  return result;
};

export function formatNumberAsObject<TF extends FractionLike = FFraction>(
  locale: string,
  unit: TUnits<TF> | null | undefined,
  number: FractionLike,
  decimalPlaces: number,
  thousandsSep: ',' | '.'
): [string, DisplayNumber] {
  let fraction = new FFraction(number);
  const numberAsObject: DisplayNumber = [];
  console.log(`fraction=${fraction}`);
  if (unit) {
    console.log(`  unit=${unit}`);
    const units = normalizeUnitsOf(unit);
    console.log(`  units=${units}`);
    fraction = convertToMultiplierUnit(fraction, units);
    console.log(`  fraction=${fraction}`);
    if (isCurrency(units)) {
      console.log(`    currency=true`);
      console.log(
        `    returned(1)->${formatCurrency(
          locale,
          unit,
          fraction,
          formatNumberAsObject
        )}`
      );
      return formatCurrencyAsObject(
        locale,
        unit,
        fraction,
        formatNumberAsObject
      );
    }
    console.log(`  continued`);
  }
  console.log(`continued || unit=false`);

  const asString = formatFraction(locale, fraction, decimalPlaces);
  console.log(`asString=${asString}`);

  // Numbers' toString isn't always formatted like [-]####.###
  const basicNumberMatch = asString.match(/^(-?)(\d+)(\.\d+)?$/);
  console.log(`basicNumberMatch=${basicNumberMatch}`);
  const unitPart = unit ? ` ${formatUnit(locale, unit, fraction)}` : '';
  console.log(`unitPart=${unitPart}`);
  if (basicNumberMatch != null) {
    console.log(`  basicNumberMatch is not null`);
    const [, sign, integerPart, decimalPart = ''] = basicNumberMatch;
    console.log(`  sign=${sign}`);
    console.log(`  integerPart=${integerPart}`);
    console.log(`  decimalPart=${decimalPart}`);
    const formattedIntegerPart =
      integerPart.length > 3
        ? commatizeEveryThreeDigits(integerPart, thousandsSep)
        : [
            {
              type: 'int',
              args: +integerPart,
            } as DisplayNumberIntegerPart,
          ];
    const formattedIntegerPartAsString = formattedIntegerPart
      .map((obj) => {
        return obj.args.toString();
      })
      .join('');
    console.log(`  formattedIntegerPart=${formattedIntegerPart}`);
    const decimalSep = thousandsSep === ',' ? '.' : ',';
    console.log(`  decimalSep=${decimalSep}`);

    const commatizedDecimalPart =
      (decimalPart && `${decimalSep}${decimalPart.slice(1)}`) || '';
    console.log(`  commatizedDecimalPart=${commatizedDecimalPart}`);
    if (sign === '-') {
      numberAsObject.push({
        type: 'signal',
        args: sign,
      } as DisplayNumberSignal);
    }

    formattedIntegerPart.forEach((part) => numberAsObject.push(part));
    if (decimalPart) {
      numberAsObject.push({
        type: 'decimalseparator',
        args: decimalSep,
      } as DisplayNumberDecSeparator);
      numberAsObject.push({
        type: 'dec',
        args: +decimalPart.slice(1),
      } as DisplayNumberDecimalPart);
    }
    console.log(numberAsObject);
    console.log(
      `  returned(2)->${removeExtraSpaces(
        `${sign}${formattedIntegerPartAsString}${commatizedDecimalPart} ${unitPart}`
      )}`
    );
    const text = removeExtraSpaces(
      `${sign}${formattedIntegerPartAsString}${commatizedDecimalPart} ${unitPart}`
    );
    return [text, numberAsObject];
  }
  console.log(`continued || basicNumberMatch is null`);
  const text = removeExtraSpaces(`${asString} ${unitPart}`);
  console.log(
    `    returned(3)->${removeExtraSpaces(`${asString} ${unitPart}`)}`
  );
  return [text, []];
}

export function formatNumber<TF extends FractionLike = FFraction>(
  locale: string,
  unit: TUnits<TF> | null | undefined,
  number: FractionLike,
  decimalPlaces = 5,
  thousandsSep = ','
): string {
  const [text] = formatNumberAsObject(
    locale,
    unit,
    number,
    decimalPlaces,
    thousandsSep === ',' ? ',' : '.'
  );
  return text;
}

export function formatNumberForReact<TF extends FractionLike = FFraction>(
  locale: string,
  unit: TUnits<TF> | null | undefined,
  number: FractionLike,
  decimalPlaces = 5,
  thousandsSep = ','
): DisplayNumber {
  const [, numberArray] = formatNumberAsObject(
    locale,
    unit,
    number,
    decimalPlaces,
    thousandsSep === ',' ? ',' : '.'
  );
  return numberArray;
}

export type FormatNumber = typeof formatNumber;
