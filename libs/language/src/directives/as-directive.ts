import { singular } from 'pluralize';
import Fraction from '@decipad/fraction';

import produce from 'immer';
import { getDefined } from '@decipad/utils';
import { RuntimeError } from '../interpreter';
import { convertTimeQuantityTo, Time, TimeQuantity } from '../date';
import { automapTypes, automapValues } from '../dimtools';
import { FractionValue, fromJS, Value } from '../interpreter/Value';
import { AST } from '../parser';
import {
  build as t,
  InferError,
  Type,
  Unit,
  Units,
  SerializedType,
} from '../type';
import { matchUnitArrays, stringifyUnits } from '../type/units';
import { areUnitsConvertible, convertBetweenUnits, parseUnit } from '../units';
import type { GetTypeCtx, GetValueCtx, Directive } from './types';
import { F, getIdentifierString, getInstanceof, U } from '../utils';

function isUserUnit(exp: AST.Expression, targetUnit: Units) {
  if (exp.type !== 'ref') {
    return false;
  }
  const unit: Units = {
    type: 'units',
    args: [parseUnit(getIdentifierString(exp))],
  };
  return !matchUnitArrays(unit, targetUnit);
}

function multiplyUnitMultipliers(units: Units | null | undefined): Fraction {
  return (units?.args || []).reduce(
    (acc, unit) => acc.mul(unit.multiplier.pow(unit.exp)),
    F(1)
  );
}

function multiplyUnitMultipliersIfNeedsEnforcing(
  units: Units | null | undefined
): Fraction {
  return (units?.args || []).reduce(
    (acc, unit) =>
      unit.enforceMultiplier ? acc.mul(unit.multiplier.pow(unit.exp)) : acc,
    F(1)
  );
}

export async function getType(
  _: AST.Expression,
  { infer }: GetTypeCtx,
  [expr, unitExpr]: [AST.Expression, AST.Expression],
  previous: SerializedType
): Promise<Type> {
  const expressionType = await infer(expr, previous);
  if (expressionType.errorCause) {
    return expressionType;
  }
  const unitExpressionType = (await infer(unitExpr)).isScalar('number');
  if (unitExpressionType.errorCause) {
    return unitExpressionType;
  }
  const { unit } = unitExpressionType.reducedToLowest();
  let targetUnit = unit;
  if (unitExpr.type === 'ref' && unit && isUserUnit(unitExpr, unit)) {
    targetUnit = U(getIdentifierString(unitExpr), {
      known: false,
      aliasFor: unit,
    });
  }
  const ret = automapTypes(
    [expressionType],
    ([expressionType]: Type[]): Type => {
      const sourceUnits = expressionType.unit;
      if (!sourceUnits || sourceUnits.args.length === 0) {
        return t.number(targetUnit);
      }

      if (unit && !areUnitsConvertible(sourceUnits, unit)) {
        return t.impossible(
          InferError.cannotConvertBetweenUnits(sourceUnits, unit)
        );
      }

      return t.number(targetUnit);
    }
  );
  return ret;
}

function inlineUnitAliases(units: Units | null): Units | null {
  if (!units) {
    return null;
  }
  return produce(units, (units) => {
    units.args = units.args.reduce<Unit[]>((units, oneUnit) => {
      if (oneUnit.aliasFor != null) {
        const unit = getDefined(inlineUnitAliases(oneUnit.aliasFor));
        for (const u of unit.args) {
          units.push(
            produce(u, (unit) => {
              unit.enforceMultiplier = true;
            })
          );
        }
      } else {
        units.push(oneUnit);
      }
      return units;
    }, []);
  });
}

export async function getValue(
  root: AST.Expression,
  { evaluate, getNodeType }: GetValueCtx,
  [expression, unitsExpression]: [AST.Expression, AST.Expression]
): Promise<Value> {
  const evalResult = await evaluate(expression);
  const targetUnitsEvalResult = await evaluate(unitsExpression);
  const targetUnitsData = getInstanceof(
    targetUnitsEvalResult.getData(),
    Fraction,
    `units needs to be a number`
  );

  const returnExpressionType = await getNodeType(root);
  const returnTypeDivider = multiplyUnitMultipliersIfNeedsEnforcing(
    inlineUnitAliases(returnExpressionType.unit)
  );

  const expressionType = await getNodeType(expression);

  const sourceUnits = inlineUnitAliases(expressionType.reducedToLowest().unit);
  const targetUnitsExpressionType = await getNodeType(unitsExpression);
  const targetUnits = inlineUnitAliases(targetUnitsExpressionType.unit);

  const targetUnitsMultiplier = multiplyUnitMultipliers(targetUnits);
  const targetMultiplierConversionRate = targetUnitsData.div(
    targetUnitsMultiplier
  );

  const conversionRate = targetMultiplierConversionRate.mul(returnTypeDivider);

  return automapValues([expressionType], [evalResult], ([value]) => {
    if (value instanceof TimeQuantity) {
      if (targetUnits && targetUnits.args.length > 1) {
        throw new RuntimeError(
          `Don't know how to convert to composed unit ${stringifyUnits(
            targetUnits
          )}`
        );
      }

      const targetUnitAsString = singular(
        (targetUnits?.args[0].unit ?? '').toLocaleLowerCase()
      );
      return fromJS(
        convertTimeQuantityTo(
          value as TimeQuantity,
          targetUnitAsString as Time.Unit
        )
      );
    }

    if (value instanceof FractionValue) {
      if (!targetUnits || !sourceUnits || sourceUnits.args.length < 1) {
        return fromJS(value.getData().div(conversionRate));
      }

      const converted = convertBetweenUnits(
        value.getData(),
        sourceUnits,
        targetUnits
      );

      return fromJS(converted.div(conversionRate));
    }

    throw new RuntimeError(
      `Don't know how to convert value to ${
        (targetUnits && stringifyUnits(targetUnits)) ||
        value.getData().toString()
      }`
    );
  });
}

export const as: Directive = {
  argCount: 2,
  getType,
  getValue,
};
