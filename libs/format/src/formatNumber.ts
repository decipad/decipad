import FFraction, { FractionLike } from '@decipad/fraction';
import { normalizeUnitsOf, TUnits } from '@decipad/language';
import pluralize from 'pluralize';
import {
  formatUnitAsParts,
  humanizeOutputOfValueAdjustingUnit,
  isUserDefined,
  prettyENumbers,
  UnitPart,
} from './formatUnit';
import { getCurrency, getPrettyCurrency, isCurrency } from './getCurrency';

type DeciNumberFormat = Intl.NumberFormatPart & {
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
  }
): DeciNumberFormat[] {
  // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat

  const fraction = new FFraction(number);
  const valOf = fraction.valueOf();
  const largeNumber = Math.abs(valOf) > 1e12;

  let partsOf: DeciNumberFormat[];

  if (unit) {
    const units = normalizeUnitsOf(unit);

    if (isCurrency(units)) {
      const args = {
        ...formattingOptions,
        ...currencyOptions,
      };
      const currency = getCurrency(unit);
      args.currency = currency.unit.toLocaleUpperCase();
      if (largeNumber) {
        args.notation = 'engineering';
      }
      partsOf = new Intl.NumberFormat(locale, args)
        .formatToParts(valOf)
        .map((u) => {
          if (u.type === 'currency') {
            return { type: 'currency', value: getPrettyCurrency(u.value) };
          }
          return u;
        });
    } else {
      //
      // we currently default to our unit formatter
      // do deprecate this code you would need to
      // https://github.com/unicode-org/cldr/blob/main/common/validity/unit.xml
      //
      // this would simplify unit display code and remove the need
      // for keeping aliases, etc in our codebase
      //
      const args = {
        ...formattingOptions,
      };
      if (isUserDefined(normalizeUnitsOf(unit))) {
        if (largeNumber) {
          args.notation = 'engineering';
        }
        args.style = 'unit';
        // NumberFormat doesnt accept any unit
        // so we need to provide one that it does, and then pluralize it
        args.unit = 'meter';
        partsOf = new Intl.NumberFormat(locale, args)
          .formatToParts(fraction.valueOf())
          .map((u) => {
            if (u.type === 'unit') {
              return {
                type: 'unit',
                value: pluralize(unit.args[0].unit, fraction.valueOf()),
              };
            }
            return u;
          });
      } else {
        const [newValOf, newUnit] = humanizeOutputOfValueAdjustingUnit(
          fraction,
          units
        );
        // dont show smart `thousand` instead of K if things are too big
        if (units && units.args.length > 1) {
          args.compactDisplay = 'short';
        }

        if (largeNumber) {
          args.notation = 'engineering';
        }

        partsOf = new Intl.NumberFormat(locale, args).formatToParts(
          newValOf.valueOf()
        );
        const partsOfUnit = formatUnitAsParts(locale, newUnit, fraction);
        partsOf.push({
          type: 'unit',
          value: partsOfUnit
            .reduce(
              //
              // we want to join strings with a space, but with expection
              // for multipliers, e.g. `km` not `k m`
              //
              (p, d, i, a) =>
                p +
                (i > 0 &&
                (a[i - 1].type === 'unit-prefix' || // `km` not `k m`
                  d.type === 'unit-exponent' || // 2^420 not 2 ^420
                  d.type === 'unit-literal' ||
                  (a[i + 1] && a[i + 1].type === 'unit-literal') ||
                  a[i - 1].type === 'unit-literal') // `1 meter per second` not `1 meter  per  second`
                  ? ''
                  : ' ') +
                d.value,
              ''
            )
            .trim(),
          partsOf: partsOfUnit,
        });
      }
    }
  } else {
    partsOf = new Intl.NumberFormat(locale, {
      ...formattingOptions,
      ...(largeNumber ||
      (fraction.mod(10).compare(0) !== 0 &&
        fraction.compare(new FFraction(0.01)) < 0)
        ? { notation: 'engineering', maximumFractionDigits: 20 }
        : {}),
    }).formatToParts(fraction.valueOf());
  }

  const ret: DeciNumberFormat[] = [];
  // control if we mutated the object
  let firstExponent: number;
  let unclean = false;
  let iForParts = 0;
  partsOf.map((e) => {
    if (e.type === 'exponentSeparator' && !firstExponent) {
      firstExponent = iForParts;
    }
    if (e.type === 'exponentInteger' || e.type === 'exponentMinusSign') {
      // ignore 1E0 which is just 1.
      if (!(e.type === 'exponentInteger' && e.value === '0')) {
        if (e.type === 'exponentInteger') {
          unclean = true;
          ret.push({ type: 'exponentSeparator', value: '×10' });
          iForParts++;
        }
        ret.push({
          type: e.type,
          originalValue: e.value,
          value: prettyENumbers(e.value),
        });
        iForParts++;
      } else {
        // we ignored at least one item
        unclean = true;
      }
    } else {
      ret.push(e);
      iForParts++;
    }
  });

  return ret.filter((_, pos) => {
    if (unclean) {
      // remove first exponentSeparator
      const firstExpAt = ret.findIndex(
        (e, i) => e.type === 'exponentSeparator' && i === firstExponent
      );

      return firstExpAt !== pos;
    }
    return true;
  });
}

export type FormatNumber = typeof formatNumber;
