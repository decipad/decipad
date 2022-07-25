import FFraction, { FractionLike } from '@decipad/fraction';
import {
  AST,
  convertToMultiplierUnit,
  normalizeUnitsOf,
  TUnits,
} from '@decipad/language';
import produce from 'immer';
import pluralize from 'pluralize';
import {
  formatUnitAsParts,
  isUserDefined,
  prettyENumbers,
  UnitPart,
} from './formatUnit';
import { getCurrency, getPrettyCurrency, hasCurrency } from './getCurrency';

const DEFAULT_PRECISION = 10;
const MAX_PRECISION = 15;

export type DeciNumberPart = Intl.NumberFormatPart & {
  originalValue?: string;
  partsOf?: UnitPart[];
};

export type DeciNumber = {
  isPrecise: boolean;
  value: number;
  asString?: string;
  partsOf: DeciNumberPart[];
};

export function numberAsString(partsOf: DeciNumberPart[]): string {
  return partsOf
    .reduce(
      //
      // we want to join strings with a space, but with exception
      // for multipliers, e.g. `km` not `k m`
      //
      (p, d) =>
        (p + (d.type === 'unit' ? ' ' : '')).replace(/  +/g, ' ') + d.value,
      ''
    )
    .trim();
}

function isLargeNumber(x: number): boolean {
  return Math.abs(x) > 1e12;
}

function getValOfAndIsPrecise(x: FFraction, places: number): [number, boolean] {
  const valOf = x.round(MAX_PRECISION).valueOf();
  // todo: review, is this enough? @pgte
  const isPrecise = !!valOf && x.equals(x.round(places));
  return [valOf, isPrecise];
}

function formatCurrency<TF extends FractionLike = FFraction>(
  locale: string,
  unit: TUnits<TF>,
  fraction: FFraction,
  places: number,
  formattingOptions: Intl.NumberFormatOptions
): DeciNumber {
  const [value, isPrecise] = getValOfAndIsPrecise(fraction, places);
  const currency = getCurrency(unit);
  const args = {
    ...formattingOptions,
  };

  args.currency = (currency.baseQuantity || currency.unit).toLocaleUpperCase();
  args.notation = isLargeNumber(value) ? 'engineering' : 'compact';

  return {
    isPrecise,
    value,
    partsOf: new Intl.NumberFormat(locale, args)
      .formatToParts(value)
      .map((u) => {
        if (u.type === 'currency') {
          return { type: 'currency', value: getPrettyCurrency(u.value) };
        }
        return u;
      }),
  };
}

function formatUnitless(
  locale: string,
  fraction: FFraction,
  places: number,
  formattingOptions: Intl.NumberFormatOptions
): DeciNumber {
  const [value, isPrecise] = getValOfAndIsPrecise(fraction, places);
  return {
    isPrecise,
    value,
    partsOf: new Intl.NumberFormat(locale, {
      ...formattingOptions,
      ...(isLargeNumber(value) ||
      (fraction.mod(10).compare(0) !== 0 &&
        fraction.compare(new FFraction(0.01)) < 0)
        ? { notation: 'engineering' }
        : {}),
    }).formatToParts(value),
  };
}

function formatUserDefinedUnit<TF extends FractionLike = FFraction>(
  locale: string,
  unit: TUnits<TF>,
  fraction: FFraction,
  places: number,
  formattingOptions: Intl.NumberFormatOptions
): DeciNumber {
  const [value, isPrecise] = getValOfAndIsPrecise(fraction, places);
  const args = { ...formattingOptions };

  if (isLargeNumber(value)) {
    args.notation = 'engineering';
  }
  args.style = 'unit';
  // NumberFormat doesnt accept crazy units
  // so we need to provide one that it does, and then pluralize it
  args.unit = 'meter';

  return {
    isPrecise,
    value,
    partsOf: new Intl.NumberFormat(locale, args)
      .formatToParts(value)
      .map((u) => {
        if (u.type === 'unit') {
          return {
            type: 'unit',
            value: pluralize(unit.args[0].unit, value),
          };
        }
        return u;
      }),
  };
}

function formatAnyUnit<TF extends FractionLike = FFraction>(
  locale: string,
  units: TUnits<TF>,
  fraction: FFraction,
  places: number,
  formattingOptions: Intl.NumberFormatOptions
): DeciNumber {
  const [value, isPrecise] = getValOfAndIsPrecise(fraction, places);
  const args = { ...formattingOptions };

  // dont show smart `thousand` instead of K if things are too big
  if (units && units.args.length > 1) {
    args.compactDisplay = 'short';
  }

  if (isLargeNumber(value)) {
    args.notation = 'engineering';
  }

  const partsOf = new Intl.NumberFormat(locale, args).formatToParts(value);

  if (units) {
    const partsOfUnit = formatUnitAsParts(locale, units, fraction);
    partsOf.push(partsOfUnit);
  }

  return {
    isPrecise,
    value,
    partsOf,
  };
}

function formatAnyCurrency<TF extends FractionLike = FFraction>(
  locale: string,
  units: TUnits<TF>,
  fraction: FFraction,
  places: number,
  formattingOptions: Intl.NumberFormatOptions,
  currencyOptions: Intl.NumberFormatOptions
): DeciNumber {
  const currencyIndex = hasCurrency(units);
  const currencyUnit = {
    type: 'units',
    args: [units.args[currencyIndex]],
  } as TUnits<TF>;
  const [value, isPrecise] = getValOfAndIsPrecise(fraction, places);

  const unitsWithoutCurrency = produce(units, (uns) => {
    uns.args.map((_, i) => {
      if (i === currencyIndex) {
        // eslint-disable-next-line no-param-reassign
        uns.args.splice(i, 1);
      }
    });
  });

  const partsOfUnits =
    unitsWithoutCurrency.args.length > 0
      ? formatAnyUnit(
          locale,
          unitsWithoutCurrency,
          new FFraction(1),
          places,
          formattingOptions
        ).partsOf.filter((e, i) => !(i === 0 && e.value === '1'))
      : [];

  const partsOfCurrency = formatCurrency(
    locale,
    produce(currencyUnit, (cu) => {
      // eslint-disable-next-line no-param-reassign
      cu.args[0].multiplier = new FFraction(1);
    }),
    fraction,
    places,
    {
      ...formattingOptions,
      ...currencyOptions,
    }
  );
  return {
    isPrecise,
    value,
    partsOf: partsOfCurrency.partsOf.concat(partsOfUnits),
  };
}

//
// dear reader, my dear reader
//
// if you take something from my book, let it be this:
// 1000 meters with multiplier of 1000 means, 1000 meters, displayed as km
//
// it does not, i repeat
// it does absolu-banana-lutely does not mean 1000 km.
// you will loose countless hours of coding if you dont believe me
// and you will literally
// go
// ...
// bananas....
//
export function formatNumber<TF extends FractionLike = FFraction>(
  locale: string,
  unit: TUnits<TF> | null | undefined,
  number: FractionLike,
  formattingOptions: Intl.NumberFormatOptions = {
    minimumIntegerDigits: 1,
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
    notation: 'compact',
    compactDisplay: 'long', // 18 thousand instead of 18K
    signDisplay: 'auto',
  },
  currencyOptions: Intl.NumberFormatOptions = {
    style: 'currency',
    currencyDisplay: 'narrowSymbol',
  },
  numberFormat: AST.NumberFormat | null = undefined
): DeciNumber {
  let deciNumber: DeciNumber;
  const fraction = new FFraction(number);
  const places = formattingOptions.maximumFractionDigits || DEFAULT_PRECISION;

  if (numberFormat === 'percentage') {
    const mulFraction = fraction.mul(100);
    const formatted = formatNumber(
      locale,
      null,
      mulFraction,
      formattingOptions,
      currencyOptions
    );
    const { partsOf } = formatted;
    const ret = partsOf.concat([{ type: 'literal', value: '%' }]);
    return {
      ...formatted,
      partsOf: ret,
      asString: numberAsString(ret),
    };
  }

  if (unit) {
    const units = normalizeUnitsOf(unit) as TUnits<TF>;

    if (hasCurrency(units) !== -1) {
      deciNumber = formatAnyCurrency(
        locale,
        units,
        fraction,
        places,
        formattingOptions,
        currencyOptions
      );
    } else if (isUserDefined(units)) {
      deciNumber = formatUserDefinedUnit(
        locale,
        units,
        fraction,
        places,
        formattingOptions
      );
    } else {
      deciNumber = formatAnyUnit(
        locale,
        units,
        convertToMultiplierUnit(fraction, units),
        places,
        formattingOptions
      );
    }
  } else {
    deciNumber = formatUnitless(locale, fraction, places, formattingOptions);
  }

  let ret: DeciNumberPart[] = [];

  let unclean = false;

  const { partsOf } = deciNumber;

  partsOf.map((e) => {
    if (
      e.type === 'exponentInteger' ||
      e.type === 'exponentMinusSign' ||
      e.type === 'exponentSeparator'
    ) {
      if (!(e.type === 'exponentInteger' && e.value === '0')) {
        if (e.type === 'exponentSeparator') {
          ret.push({
            type: 'exponentSeparator',
            originalValue: e.value,
            value: '×10',
          });
        } else {
          ret.push({
            type: e.type,
            originalValue: e.value,
            value: prettyENumbers(e.value),
          });
        }
      } else {
        // ignore 1E0 which is just 1.
        unclean = true;
      }
    } else {
      ret.push(e);
    }
  });

  ret = ret.filter((_, pos) => {
    if (unclean) {
      // remove first exponentSeparator, for style
      const firstExpAt = ret.findIndex((e) => e.type === 'exponentSeparator');
      return firstExpAt !== pos;
    }
    return true;
  });

  return { ...deciNumber, asString: numberAsString(ret), partsOf: ret };
}
export type FormatNumber = typeof formatNumber;
