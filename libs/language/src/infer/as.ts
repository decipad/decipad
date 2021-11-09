import { getDefined } from '@decipad/utils';
import produce from 'immer';
import { AST } from '../parser';
import { Type, build as t } from '../type';
import { Context } from './context';
import { inferExpression } from '.';
import { getUnitByName, areUnitsConvertible } from '../units';
import { stringifyUnits } from '../type/units';

export async function inferAs(
  ctx: Context,
  expr: AST.Expression,
  _units: AST.Units
): Promise<Type> {
  const expressionType = await inferExpression(ctx, expr);
  const { units } = _units;
  if (units.length !== 1) {
    return t.impossible(
      `don't know how to convert to unit ${stringifyUnits(units)}`
    );
  }

  const targetUnitName = getDefined(units[0].unit);

  if (expressionType.timeUnits) {
    const targetUnit = getUnitByName(targetUnitName);
    if (!targetUnit || targetUnit.baseQuantity !== 'time') {
      return t.impossible(
        `Don't know how to convert from time quantity to ${targetUnitName}`
      );
    }

    return t.number(units);
  }

  if (expressionType.isScalar('number').errorCause == null) {
    const sourceUnits = expressionType.unit;
    if (sourceUnits && sourceUnits.length > 1) {
      return t.impossible(
        `Don't know how to convert from composed units ${stringifyUnits(
          sourceUnits
        )}`
      );
    }
    if (!sourceUnits || sourceUnits.length === 0) {
      return t.number(units);
    }

    const sourceUnit = sourceUnits[0];
    const sourceUnitName = sourceUnit.unit;

    if (!areUnitsConvertible(sourceUnitName, targetUnitName)) {
      return t.impossible(
        `Don't know how to convert between units ${sourceUnitName} and ${targetUnitName}`
      );
    }

    const resultUnit = produce(sourceUnit, (unit) => {
      unit.unit = targetUnitName;
    });

    return t.number([resultUnit]);
  }

  return t.impossible(`Don't know how to convert`);
}
