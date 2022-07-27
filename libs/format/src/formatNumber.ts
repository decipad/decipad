import FFraction, { FractionLike } from '@decipad/fraction';
import {
  AST,
  convertToMultiplierUnit,
  normalizeUnitsOf,
  TUnits,
} from '@decipad/language';
import produce, { Draft } from 'immer';
import pluralize from 'pluralize';
import {
  formatUnitAsParts,
  isUserDefined,
  prettyENumbers,
  UnitPart,
} from './formatUnit';
import { getCurrency, getPrettyCurrency, hasCurrency } from './getCurrency';
import { isEdgeCaseNumber, formatEdgeCaseNumber } from './formatEdgeCaseNumbers'

const DEFAULT_PRECISION = 10;
const MAX_PRECISION = 15;

const DEFAULT_NUMBER_OPTIONS: Intl.NumberFormatOptions = {
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
  notation: 'compact',
  compactDisplay: 'long', // 18 thousand instead of 18K
};
const DEFAULT_CURRENCY_OPTIONS: Intl.NumberFormatOptions = {
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
  compactDisplay: 'long', // 18 thousand instead of 18K
  style: 'currency',
  currencyDisplay: 'narrowSymbol',
};
const MODE_DECIMAL_PLACES = { tooltip: 5, default: 2 };

export type DeciNumberPart = ( Intl.NumberFormatPart | { type: 'ellipsis', value: string } | { type: 'roughly', value: string } ) & {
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

function isLargeNumber(x: FFraction): boolean {
  return x.compare(new FFraction(1_000_000_000_000n)) > 0;
}

const formatToParts = (
  locale: string,
  args: Intl.NumberFormatOptions,
  n: FFraction,
  mapParts: (num: DeciNumberPart[]) => DeciNumberPart[]
): DeciNumber => {
  const value = n.round(MAX_PRECISION).valueOf();

  const places = args.maximumFractionDigits ?? DEFAULT_PRECISION
  // todo: review, is this enough? @pgte
  const isPrecise =
    !!value &&
    n.equals(n.round(places));

  let partsOf: DeciNumberPart[]

  if (isEdgeCaseNumber(n)) {
    // Number is too large or too small for floats
    const placeholder = 99
    partsOf = new Intl.NumberFormat(locale, args)
      .formatToParts(placeholder)
      .flatMap(part => {
        if (part.type === 'integer' && part.value === String(placeholder)) {
          return formatEdgeCaseNumber(n, places)
        }
        return [part]
      })
  } else {
    partsOf = new Intl.NumberFormat(locale, args).formatToParts(n.valueOf());
  }

  if (!isPrecise) {
    partsOf = [{ type: 'roughly', value: '~'}, ...partsOf]
  }

  return { isPrecise, partsOf: mapParts(partsOf), value }
};

function formatCurrency<TF extends FractionLike = FFraction>(
  locale: string,
  unit: TUnits<TF>,
  fraction: FFraction,
  formattingMode: 'tooltip' | 'default'
): DeciNumber {
  const currency = getCurrency(unit);

  const numberFormatOptions: Intl.NumberFormatOptions = {
    ...DEFAULT_CURRENCY_OPTIONS,
    maximumFractionDigits: MODE_DECIMAL_PLACES[formattingMode],
    currency: (currency.baseQuantity || currency.unit).toLocaleUpperCase(),
    notation: isLargeNumber(fraction) ? 'engineering' : 'compact',
  };

  return formatToParts(locale, numberFormatOptions, fraction, (parts) =>
    parts.map((u) => {
      if (u.type === 'currency') {
        return { type: 'currency', value: getPrettyCurrency(u.value) };
      }
      return u;
    })
  );
}

function formatUnitless(
  locale: string,
  fraction: FFraction,
  formattingMode: 'tooltip' | 'default'
): DeciNumber {
  const formattingOptions: Intl.NumberFormatOptions = {
    ...(formattingMode === 'default'
      ? DEFAULT_NUMBER_OPTIONS
      : { maximumFractionDigits: 5 }),
    ...(isLargeNumber(fraction) ||
    (fraction.mod(10).compare(0) !== 0 &&
      fraction.compare(new FFraction(0.01)) < 0)
      ? { notation: 'engineering' }
      : {}),
  };

  return formatToParts(locale, formattingOptions, fraction, (x) => x);
}

function formatUserDefinedUnit<TF extends FractionLike = FFraction>(
  locale: string,
  unit: TUnits<TF>,
  fraction: FFraction,
  formattingMode: 'tooltip' | 'default'
): DeciNumber {
  const args: Intl.NumberFormatOptions = {
    ...DEFAULT_NUMBER_OPTIONS,
    maximumFractionDigits: MODE_DECIMAL_PLACES[formattingMode],
  };

  if (isLargeNumber(fraction)) {
    args.notation = 'engineering';
  }
  args.style = 'unit';
  // NumberFormat doesnt accept crazy units
  // so we need to provide one that it does, and then pluralize it
  args.unit = 'meter';

  return formatToParts(locale, args, fraction, (parts) =>
    parts.map((u) => {
      if (u.type === 'unit') {
        return {
          type: 'unit',
          value: pluralize(unit.args[0].unit, fraction.valueOf()),
        };
      }
      return u;
    })
  );
}

function formatAnyUnit<TF extends FractionLike = FFraction>(
  locale: string,
  units: TUnits<TF>,
  fraction: FFraction,
  formattingMode: 'tooltip' | 'default'
): DeciNumber {
  const args = {
    ...DEFAULT_NUMBER_OPTIONS,
    maximumFractionDigits: MODE_DECIMAL_PLACES[formattingMode],
  };

  // dont show smart `thousand` instead of K if things are too big
  if (units && units.args.length > 1) {
    args.compactDisplay = 'short';
  }

  if (isLargeNumber(fraction)) {
    args.notation = 'engineering';
  }

  return formatToParts(locale, args, fraction, (parts) => {
    if (units) {
      return [...parts, formatUnitAsParts(locale, units, fraction)];
    }
    return parts;
  });
}

function formatAnyCurrency<TF extends FractionLike = FFraction>(
  locale: string,
  units: TUnits<TF>,
  fraction: FFraction,
  formattingMode: 'tooltip' | 'default'
): DeciNumber {
  const currencyIndex = hasCurrency(units);
  const currencyUnit = {
    type: 'units',
    args: [units.args[currencyIndex]],
  } as TUnits<TF>;
  const unitsWithoutCurrency = produce(units, (uns) => {
    uns.args.map((_, i) => {
      if (i === currencyIndex) {
        // eslint-disable-next-line no-param-reassign
        uns.args.splice(i, 1);
      }
    });
  });

  const otherUnitsMult = (unitsWithoutCurrency.args || []).reduce(
    (ac, current) => {
      return ac.mul(current.multiplier);
    },
    new FFraction(1)
  );

  const partsOfUnits =
    unitsWithoutCurrency.args.length > 0
      ? formatAnyUnit(
          locale,
          unitsWithoutCurrency,
          new FFraction(1),
          formattingMode
        ).partsOf.filter((e, i) => !(i === 0 && e.value === '1'))
      : [];

  const partsOfCurrency = formatCurrency(
    locale,
    produce(currencyUnit, (cu) => {
      // eslint-disable-next-line no-param-reassign
      cu.args[0].multiplier = new FFraction(1) as never as Draft<TF>;
    }),
    fraction.mul(otherUnitsMult),
    formattingMode
  );

  return {
    ...partsOfCurrency,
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
  formattingMode: 'tooltip' | 'default' = 'default',
  numberFormat: AST.NumberFormat | null = undefined
): DeciNumber {
  const fraction = new FFraction(number);

  if (numberFormat === 'percentage') {
    const mulFraction = fraction.mul(100);
    const formatted = formatNumber(locale, null, mulFraction, formattingMode);
    const partsOf: DeciNumberPart[] = [
      ...formatted.partsOf,
      { type: 'literal', value: '%' },
    ];
    return {
      ...formatted,
      partsOf,
      asString: numberAsString(partsOf),
    };
  }

  let deciNumber: DeciNumber;
  if (unit) {
    const units = normalizeUnitsOf(unit) as TUnits<TF>;

    if (hasCurrency(units) !== -1) {
      deciNumber = formatAnyCurrency(locale, units, fraction, formattingMode);
    } else if (isUserDefined(units)) {
      deciNumber = formatUserDefinedUnit(
        locale,
        units,
        fraction,
        formattingMode
      );
    } else {
      const scaledToUnit = convertToMultiplierUnit(fraction, units);
      deciNumber = formatAnyUnit(locale, units, scaledToUnit, formattingMode);
    }
  } else {
    deciNumber = formatUnitless(locale, fraction, formattingMode);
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
