import { singular } from 'pluralize';
import Fraction from '@decipad/fraction';

import produce from 'immer';
import { getDefined } from '@decipad/utils';
import { RuntimeError } from '../interpreter';
import { convertTimeQuantityTo, Time, TimeQuantity } from '../date';
import { automapTypes, automapValues } from '../dimtools';
import { FractionValue, fromJS, Value } from '../interpreter/Value';
import { AST } from '../parser';
import { Expression } from '../parser/ast-types';
import { build as t, InferError, Type, Unit, Units } from '../type';
import { matchUnitArrays, stringifyUnits } from '../type/units';
import { areUnitsConvertible, convertBetweenUnits, parseUnit } from '../units';
import type { GetTypeCtx, GetValueCtx, Directive } from './types';
import { F, getIdentifierString, getInstanceof, U } from '../utils';

function isUserUnit(exp: AST.Ref, targetUnit: Units) {
  const unit: Units = {
    type: 'units',
    args: [parseUnit(getIdentifierString(exp))],
  };
  return !matchUnitArrays(unit, targetUnit);
}

function multiplyUnitMultipliers(units: Units | null | undefined): Fraction {
  return (units?.args || []).reduce(
    (acc, unit) => acc.mul(unit.multiplier),
    F(1)
  );
}

function multiplyUnitMultipliersIfNeedsEnforcing(
  units: Units | null | undefined
): Fraction {
  return (units?.args || []).reduce(
    (acc, unit) => (unit.enforceMultiplier ? acc.mul(unit.multiplier) : acc),
    F(1)
  );
}

export async function getType(
  { infer }: GetTypeCtx,
  expr: AST.Expression,
  unitExpr: AST.Expression
): Promise<Type> {
  const expressionType = await infer(expr);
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
    console.log('is user unit');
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
  console.log('getType returns', ret.unit);
  return ret;
}

function inlineUnitAliases(units: Units | null): Units | undefined {
  if (!units) {
    return undefined;
  }
  return produce(units, (units) => {
    units.args = units.args.reduce<Unit[]>((units, oneUnit) => {
      if (oneUnit.aliasFor != null) {
        console.log('ALIAS HERE');
        const unit = getDefined(inlineUnitAliases(oneUnit.aliasFor));
        for (const u of unit.args) {
          units.push(
            produce(u, (unit) => {
              console.log('ENFORCING MULTIPLIER');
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
  { evaluate, getNodeType }: GetValueCtx,
  expression: Expression,
  unitsExpression: Expression
): Promise<Value> {
  const evalResult = await evaluate(expression);
  const unitsEvalResult = await evaluate(unitsExpression);
  const unitsData = getInstanceof(
    unitsEvalResult.getData(),
    Fraction,
    `units needs to be a number`
  );

  console.log('unitsData:', unitsData.toString());

  const expressionType = await getNodeType(expression);

  const sourceUnits = expressionType.reducedToLowest().unit;
  const targetUnitsExpressionType = await getNodeType(unitsExpression);
  console.log('targetUnitsExpressionType.unit', targetUnitsExpressionType.unit);
  const units = targetUnitsExpressionType.unit;

  console.log('units:', units?.args);

  return automapValues([expressionType], [evalResult], ([value]) => {
    if (value instanceof TimeQuantity) {
      if (units && units.args.length > 1) {
        throw new RuntimeError(
          `Don't know how to convert to composed unit ${stringifyUnits(units)}`
        );
      }

      const targetUnitAsString = singular(
        (units?.args[0].unit ?? '').toLocaleLowerCase()
      );
      return fromJS(
        convertTimeQuantityTo(
          value as TimeQuantity,
          targetUnitAsString as Time.Unit
        )
      );
    }

    if (value instanceof FractionValue) {
      isUserUnit(unitsExpression, units);
      const unitDivFactor = unitsData.div(multiplyUnitMultipliers(units));
      if (!units || !sourceUnits || sourceUnits.args.length < 1) {
        return fromJS(value.getData().div(unitDivFactor));
      }
      console.log('unitDivFactor', unitDivFactor.toString());

      const converted = convertBetweenUnits(
        value.getData(),
        sourceUnits,
        units
      );

      console.log('converted:', converted.toString());

      return fromJS(converted.div(unitDivFactor));
    }

    throw new RuntimeError(
      `Don't know how to convert value to ${
        (units && stringifyUnits(units)) || value.getData().toString()
      }`
    );
  });
}

export const as: Directive = {
  argCount: 2,
  getType,
  getValue,
};
