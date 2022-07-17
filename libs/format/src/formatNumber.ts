import FFraction, { FractionLike } from '@decipad/fraction';
import {
  convertToMultiplierUnit,
  normalizeUnitsOf,
  TUnits,
} from '@decipad/language';
import { formatUnitAsParts, UnitPart } from './formatUnit';
import { getCurrency, getPrettyCurrency, isCurrency } from './getCurrency';

type DeciNumberFormat = Intl.NumberFormatPart & {
  partsOf?: UnitPart[];
};

export function numberAsString(partsOf: DeciNumberFormat[]): string {
  return partsOf
    .reduce(
      //
      // we want to join strings with a space, but with expection
      // for multipliers, e.g. `km` not `k m`
      //
      (p, d) => p + (d.type === 'unit' ? ' ' : '') + d.value,
      ''
    )
    .trim();
}

export function formatNumber<TF extends FractionLike = FFraction>(
  locale: string,
  unit: TUnits<TF> | null | undefined,
  number: FractionLike,
  decimalPlaces = 2
): DeciNumberFormat[] {
  const args: Intl.NumberFormatOptions = {
    minimumIntegerDigits: 1,
    maximumFractionDigits: decimalPlaces,
    minimumFractionDigits: 0,
    notation: 'compact',
  };

  const fraction = new FFraction(number);

  let partsOf: DeciNumberFormat[];

  if (unit) {
    const units = normalizeUnitsOf(unit);
    const valOf = convertToMultiplierUnit(fraction, units).valueOf();

    if (isCurrency(units)) {
      args.style = 'currency';
      const currency = getCurrency(unit);
      args.currency = currency.unit.toLocaleUpperCase();
      partsOf = new Intl.NumberFormat(locale, args)
        .formatToParts(valOf)
        .map((u) => {
          if (u.type === 'currency') {
            return { type: 'currency', value: getPrettyCurrency(u.value) };
          }
          return u;
        });
    } else {
      partsOf = new Intl.NumberFormat(locale, args).formatToParts(valOf);
      const partsOfUnit = formatUnitAsParts(locale, unit, fraction);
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
              (a[i - 1].type === 'unit-prefix' || d.type === 'unit-exponent')
                ? ''
                : ' ') +
              d.asString,
            ''
          )
          .trim(),
        partsOf: partsOfUnit,
      });
    }
  } else {
    partsOf = new Intl.NumberFormat(locale, args).formatToParts(
      fraction.valueOf()
    );
  }

  return partsOf;
}

export type FormatNumber = typeof formatNumber;
