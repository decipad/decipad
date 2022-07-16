import FFraction, { FractionLike, ONE } from '@decipad/fraction';
import { TUnit, TUnits } from '@decipad/language';
import { getDefined } from '@decipad/utils';
import * as CurrencyUnits from '../../language/src/units/currency-units';

function isCurrencyUnit<TF extends FractionLike = FFraction>(
  unit: TUnit<TF> | null
): boolean {
  return (
    unit != null &&
    unit.baseSuperQuantity === 'currency' &&
    new FFraction(unit.exp).equals(ONE)
  );
}

export function isCurrency<TF extends FractionLike = FFraction>(
  unit: TUnits<TF> | null
): boolean {
  if (unit?.args.length === 1) {
    return isCurrencyUnit(unit.args[0]);
  }
  return false;
}

export function formatCurrency<TF extends FractionLike = FFraction>(
  unit: TUnits<TF>
): TUnit<TF> {
  const currencyIndex = unit.args.findIndex(isCurrencyUnit);
  const currencyUnit = getDefined(
    (currencyIndex >= 0 && unit?.args[currencyIndex]) || undefined
  );

  return currencyUnit;
}

export function getPrettyCurrency(unit: string): string {
  const unitDef = CurrencyUnits.units.filter((x) => x.baseQuantity === unit);
  if (unitDef[0] && unitDef[0].pretty) {
    return unitDef[0].pretty;
  }
  return unit;
}
