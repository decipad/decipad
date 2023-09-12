import { DeciNumberRep } from '@decipad/format';
import { ResultPrecision } from '../types';
import { useCallback, useMemo } from 'react';

export const usePrecisionResultString = (
  value: DeciNumberRep,
  precision: ResultPrecision
) => {
  const unit = useMemo(
    () => value.partsOf.find((part) => part.type === 'unit')?.value || '',
    [value]
  );

  const currency = useMemo(
    () => value.partsOf.find((part) => part.type === 'currency')?.value || '',
    [value]
  );
  const financialString = useMemo(
    () =>
      `${currency}${
        value.formatOptions.asStringFinancial || value.asString
      } ${unit}`,
    [value, currency, unit]
  );
  const preciseString = useMemo(
    () => `${currency}${value.asStringPrecise} ${unit}`,
    [value, currency, unit]
  );
  const smartString = useMemo(() => value.asString, [value]);

  const getPrecisionResultString = useCallback(
    (p: string) => {
      switch (p) {
        case 'financial':
          return financialString;
        case 'precise':
          return preciseString;
        case 'smart':
          return smartString;
        default:
          return smartString;
      }
    },
    [financialString, preciseString, smartString]
  );

  const resultString = useMemo(
    () => getPrecisionResultString(precision),
    [getPrecisionResultString, precision]
  );

  return [resultString, smartString, preciseString, financialString] as const;
};
