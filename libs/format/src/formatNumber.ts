import FFraction, { FractionLike } from '@decipad/fraction';
import {
  convertToMultiplierUnit,
  normalizeUnitsOf,
  TUnits,
} from '@decipad/language';
import { formatCurrency, getPrettyUnit, isCurrency } from './formatCurrency';

export function formatNumber<TF extends FractionLike = FFraction>(
  locale: string,
  unit: TUnits<TF> | null | undefined,
  number: FractionLike,
  decimalPlaces = 2
) {
  const args: Intl.NumberFormatOptions = {
    minimumIntegerDigits: 1,
    maximumFractionDigits: decimalPlaces,
    minimumFractionDigits: 0,
  };

  const fraction = new FFraction(number);

  let partsOf;

  if (unit) {
    const units = normalizeUnitsOf(unit);
    const valOf = convertToMultiplierUnit(fraction, units).valueOf();
    if (isCurrency(units)) {
      args.style = 'currency';
      const currency = formatCurrency(unit);
      args.currency = currency.unit.toLocaleUpperCase();
      partsOf = new Intl.NumberFormat(locale, args)
        .formatToParts(valOf)
        .map((u) => {
          if (u.type === 'currency') {
            const prettyCurrency = getPrettyUnit(u.value);
            if (typeof prettyCurrency === 'string') {
              return { type: 'currency', value: prettyCurrency };
            }
            return u;
          }
          return u;
        });
    } else {
      partsOf = new Intl.NumberFormat(locale, args).formatToParts(valOf);
      const { unit: unitSymbol, multiplier, exp } = unit.args[0];
      const multALike = new FFraction(multiplier);
      const expALike = new FFraction(exp);
      if (multALike && !multALike.equals(1)) {
        partsOf.push({
          type: 'multiplier',
          value: new Intl.NumberFormat(locale).format(multALike.valueOf()),
        });
      }

      partsOf.push({
        type: 'unit',
        value: unitSymbol,
      });

      if (expALike && !expALike.equals(1)) {
        partsOf.push({
          type: 'exponent',
          value: new Intl.NumberFormat(locale).format(expALike.valueOf()),
        });
      }
    }
  } else {
    partsOf = new Intl.NumberFormat(locale, args).formatToParts(
      fraction.valueOf()
    );
  }

  return partsOf;
}

export type FormatNumber = typeof formatNumber;
