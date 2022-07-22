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
  humanizeOutputOfValueAdjustingUnit,
  isUserDefined,
  prettyENumbers,
  UnitPart,
} from './formatUnit';
import { getCurrency, getPrettyCurrency, hasCurrency } from './getCurrency';

export type DeciNumberFormat = Intl.NumberFormatPart & {
  originalValue?: string;
  partsOf?: UnitPart[];
};

export function numberAsString(partsOf: DeciNumberFormat[]): string {
  return partsOf
    .reduce(
      //
      // we want to join strings with a space, but with expection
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

function formatCurrency<TF extends FractionLike = FFraction>(
  locale: string,
  unit: TUnits<TF>,
  valOf: number,
  formattingOptions: Intl.NumberFormatOptions
): DeciNumberFormat[] {
  const currency = getCurrency(unit);
  const args = {
    ...formattingOptions,
  };

  args.currency = (currency.baseQuantity || currency.unit).toLocaleUpperCase();
  args.notation = isLargeNumber(valOf) ? 'engineering' : 'compact';

  return new Intl.NumberFormat(locale, args).formatToParts(valOf).map((u) => {
    if (u.type === 'currency') {
      return { type: 'currency', value: getPrettyCurrency(u.value) };
    }
    return u;
  });
}

function formatUnitless(
  locale: string,
  fraction: FFraction,
  formattingOptions: Intl.NumberFormatOptions
): DeciNumberFormat[] {
  const valOf = fraction.valueOf();
  return new Intl.NumberFormat(locale, {
    ...formattingOptions,
    ...(isLargeNumber(valOf) ||
    (fraction.mod(10).compare(0) !== 0 &&
      fraction.compare(new FFraction(0.01)) < 0)
      ? { notation: 'engineering' }
      : {}),
  }).formatToParts(valOf);
}

function formatUserDefinedUnit<TF extends FractionLike = FFraction>(
  locale: string,
  unit: TUnits<TF>,
  valOf: number,
  formattingOptions: Intl.NumberFormatOptions
): DeciNumberFormat[] {
  const args = { ...formattingOptions };

  if (isLargeNumber(valOf)) {
    args.notation = 'engineering';
  }
  args.style = 'unit';
  // NumberFormat doesnt accept crazy units
  // so we need to provide one that it does, and then pluralize it
  args.unit = 'meter';

  return new Intl.NumberFormat(locale, args).formatToParts(valOf).map((u) => {
    if (u.type === 'unit') {
      return {
        type: 'unit',
        value: pluralize(unit.args[0].unit, valOf),
      };
    }
    return u;
  });
}

function formatAnyUnit<TF extends FractionLike = FFraction>(
  locale: string,
  units: TUnits<TF>,
  fraction: FFraction,
  formattingOptions: Intl.NumberFormatOptions
): DeciNumberFormat[] {
  const args = { ...formattingOptions };
  const [newValOf, newUnit] = humanizeOutputOfValueAdjustingUnit(
    fraction,
    units
  );

  // dont show smart `thousand` instead of K if things are too big
  if (units && units.args.length > 1) {
    args.compactDisplay = 'short';
  }

  if (isLargeNumber(fraction.valueOf())) {
    args.notation = 'engineering';
  }

  const partsOf = new Intl.NumberFormat(locale, args).formatToParts(
    newValOf.valueOf()
  );

  if (newUnit) {
    const partsOfUnit = formatUnitAsParts(locale, newUnit, newValOf);
    partsOf.push(partsOfUnit);
  }

  return partsOf;
}

function formatAnyCurrency<TF extends FractionLike = FFraction>(
  locale: string,
  units: TUnits<TF>,
  fraction: FFraction,
  formattingOptions: Intl.NumberFormatOptions,
  currencyOptions: Intl.NumberFormatOptions
): DeciNumberFormat[] {
  const currencyIndex = hasCurrency(units);
  const currencyUnit = {
    type: 'units',
    args: [units.args[currencyIndex]],
  } as TUnits<TF>;
  const currencyMultiplier = currencyUnit.args[0].multiplier;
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
          formattingOptions
        ).filter((e, i) => !(i === 0 && e.value === '1'))
      : [];
  const partsOfCurrency = formatCurrency(
    locale,
    produce(currencyUnit, (cu) => {
      // eslint-disable-next-line no-param-reassign
      cu.args[0].multiplier = new FFraction(1) as never as Draft<TF>;
    }),
    fraction.mul(currencyMultiplier).valueOf(),
    {
      ...formattingOptions,
      ...currencyOptions,
    }
  );
  return partsOfCurrency.concat(partsOfUnits);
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
): DeciNumberFormat[] {
  let partsOf: DeciNumberFormat[];
  const fraction = new FFraction(number);
  const valOf = fraction.valueOf();

  if (numberFormat === 'percentage') {
    const mulFraction = fraction.mul(100);
    return formatNumber(
      locale,
      null,
      mulFraction,
      formattingOptions,
      currencyOptions
    ).concat([{ type: 'literal', value: '%' }]);
  }

  if (unit) {
    const units = normalizeUnitsOf(unit) as TUnits<TF>;

    if (hasCurrency(units) !== -1) {
      partsOf = formatAnyCurrency(
        locale,
        units,
        fraction,
        formattingOptions,
        currencyOptions
      );
    } else if (isUserDefined(units)) {
      partsOf = formatUserDefinedUnit(locale, units, valOf, formattingOptions);
    } else {
      partsOf = formatAnyUnit(
        locale,
        units,
        convertToMultiplierUnit(fraction, units),
        formattingOptions
      );
    }
  } else {
    partsOf = formatUnitless(locale, fraction, formattingOptions);
  }

  const ret: DeciNumberFormat[] = [];

  let unclean = false;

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

  return ret.filter((_, pos) => {
    if (unclean) {
      // remove first exponentSeparator, for style
      const firstExpAt = ret.findIndex((e) => e.type === 'exponentSeparator');
      return firstExpAt !== pos;
    }
    return true;
  });
}
export type FormatNumber = typeof formatNumber;
