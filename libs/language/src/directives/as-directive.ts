import type {
  Unit as TUnit,
  AST,
  Type,
  Value as ValueTypes,
} from '@decipad/language-interfaces';
import DeciNumber, { DeciNumberBase, N, ONE } from '@decipad/number';
import { produce, getDefined, getInstanceof, identity } from '@decipad/utils';
// eslint-disable-next-line no-restricted-imports
import {
  Dimension,
  InferError,
  RuntimeError,
  Unit,
  Value,
  areUnitsConvertible,
  convertBetweenUnits,
  isErrorType,
  parseUnit,
  buildType as t,
} from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { getIdentifierString, U } from '@decipad/language-utils';
import { evaluate } from '../interpreter';
import type { DirectiveImpl } from './types';
import {
  isTypeCoercionTarget,
  coerceType,
  coerceValue,
} from '../type-coercion';
import { inferExpression } from '../infer/infer';
import { TScopedRealm } from '../scopedRealm';
import { UnknownValue } from 'libs/language-types/src/Value';

function isUserUnit(exp: AST.Expression, targetUnit: TUnit[]) {
  if (exp.type !== 'ref') {
    return false;
  }
  const unit: TUnit[] = [parseUnit(getIdentifierString(exp))];
  return !Unit.matchUnitArrays(unit, targetUnit);
}

function singleUnitRef(unit?: TUnit): string | undefined {
  if (!unit || !unit.exp.equals(ONE) || !unit.multiplier.equals(ONE)) {
    return undefined;
  }
  return unit.unit;
}

function isTypeCoercion(units: TUnit[]): boolean {
  if (units.length !== 1) {
    return false;
  }
  const [unit] = units;
  const ref = singleUnitRef(unit);
  if (!ref) {
    return false;
  }
  return isTypeCoercionTarget(ref);
}

function multiplyUnitMultipliers(
  units: TUnit[] | null | undefined
): DeciNumber {
  return (units || []).reduce(
    (acc, unit) => acc.mul(unit.multiplier.pow(unit.exp)),
    N(1)
  );
}

function multiplyUnitMultipliersIfNeedsEnforcing(
  units: TUnit[] | null | undefined
): DeciNumber {
  return (units || []).reduce(
    (acc, unit) =>
      unit.enforceMultiplier ? acc.mul(unit.multiplier.pow(unit.exp)) : acc,
    N(1)
  );
}

const getNumberType = async (
  ctx: TScopedRealm,
  expressionType: Type,
  unitExpr: AST.Expression,
  builtType: (numberType: Type) => Type = identity
): Promise<Type> => {
  if (representsPercentage(unitExpr)) {
    return Dimension.automapTypes(
      ctx.utils,
      [await expressionType.isScalar('number')],
      (): Type => {
        return t.number(null, 'percentage');
      }
    );
  }

  const unitExpressionType = await (
    await inferExpression(ctx, unitExpr)
  ).isScalar('number');
  if (unitExpressionType.errorCause) {
    return unitExpressionType;
  }
  const { unit } = await unitExpressionType.reducedToLowest();
  let targetUnit = unit;
  if (unitExpr.type === 'ref' && unit && isUserUnit(unitExpr, unit)) {
    targetUnit = U(unitExpr.previousVarName ?? getIdentifierString(unitExpr), {
      known: false,
      aliasFor: unit,
    });
  }

  if (targetUnit != null && isTypeCoercion(targetUnit)) {
    return coerceType(
      ctx,
      expressionType,
      getDefined(singleUnitRef(targetUnit[0]))
    );
  }

  return Dimension.automapTypes(
    ctx.utils,
    [expressionType],
    ([expressionType]: Type[]): Type => {
      const sourceUnits = expressionType.unit;
      if (!sourceUnits || sourceUnits.length === 0) {
        return builtType(t.number(targetUnit));
      }

      if (unit && !areUnitsConvertible(sourceUnits, unit)) {
        if (
          areUnitsConvertible(sourceUnits, unit, { tolerateImprecision: true })
        ) {
          // Only imprecision available today
          return builtType(
            t.number(targetUnit, undefined, 'month-day-conversion')
          );
        }
        return t.impossible(
          InferError.cannotConvertBetweenUnits(sourceUnits, unit)
        );
      }

      return builtType(t.number(targetUnit));
    }
  );
};

const getTrendType = async (
  ctx: TScopedRealm,
  expressionType: Type,
  unitExpr: AST.Expression
): Promise<Type> =>
  getNumberType(ctx, getDefined(expressionType.trendOf), unitExpr, (type) =>
    t.trend({ trendOf: type })
  );

export const getType: DirectiveImpl<AST.AsDirective>['getType'] = async (
  ctx,
  { args: [, expr, unitExpr] }
): Promise<Type> => {
  const expressionType = await inferExpression(ctx, expr);
  if (expressionType.errorCause) {
    return expressionType;
  }
  const reducedToLowest = await expressionType.reducedToLowest();
  if (reducedToLowest.trendOf) {
    return getTrendType(ctx, expressionType, unitExpr);
  }

  return getNumberType(ctx, expressionType, unitExpr);
};

function inlineUnitAliases(units: TUnit[] | null): TUnit[] | null {
  if (!units) {
    return null;
  }
  return units.reduce<TUnit[]>((units, oneUnit) => {
    if (oneUnit.aliasFor != null) {
      const unit = getDefined(inlineUnitAliases(oneUnit.aliasFor));
      for (const u of unit) {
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
}

const numberToPercentage = (
  [value]: ValueTypes.Value[],
  [targetType]: Type[]
) => {
  const noMultiplier = Unit.convertToMultiplierUnit(
    getInstanceof(value, Value.NumberValue).value,
    targetType.unit
  );
  return Value.NumberValue.fromValue(noMultiplier);
};

const convertUnits =
  (
    targetUnits: TUnit[] | null,
    sourceUnits: TUnit[] | null,
    conversionRate: DeciNumberBase,
    defaultValue: ValueTypes.Value
  ) =>
  async ([value]: ValueTypes.Value[]) => {
    if (value instanceof Value.NumberValue) {
      if (!targetUnits || !sourceUnits || sourceUnits.length < 1) {
        return Value.fromJS(
          (await value.getData()).div(conversionRate),
          defaultValue
        );
      }

      const converted = convertBetweenUnits(
        await value.getData(),
        sourceUnits,
        targetUnits,
        { tolerateImprecision: true }
      );

      return Value.fromJS(converted.div(conversionRate), defaultValue);
    }

    throw targetUnits
      ? InferError.cannotConvertToUnit(targetUnits)
      : new RuntimeError(
          `Don't know how to convert value to ${value?.getData()?.toString()}`
        );
  };

const getNumberValue = async (
  realm: TScopedRealm,
  root: AST.AsDirective,
  expressionType: Type,
  expression: AST.Expression,
  unitsExpression: AST.Expression
) => {
  const expressionValue = await evaluate(realm, expression);

  if (representsPercentage(unitsExpression)) {
    return Dimension.automapValues(
      realm.utils,
      [expressionType],
      [expressionValue],
      numberToPercentage
    );
  }

  const targetUnitExpressionType = await (
    await inferExpression(realm, unitsExpression)
  ).isScalar('number');
  const { unit: targetUnit } =
    (!isErrorType(targetUnitExpressionType) &&
      (await targetUnitExpressionType.reducedToLowest())) ||
    {};

  // type coercions
  if (targetUnit != null && isTypeCoercion(targetUnit)) {
    return coerceValue(
      realm,
      expressionType,
      expressionValue,
      getDefined(singleUnitRef(targetUnit[0]))
    );
  }

  const returnExpressionType = realm.getTypeAt(root);
  const targetUnitsEvalResult = await evaluate(realm, unitsExpression);
  const targetUnitsData = getInstanceof(
    await targetUnitsEvalResult.getData(),
    DeciNumber,
    `units needs to be a number:`
  );

  const targetUnitsExpressionType = realm.getTypeAt(unitsExpression);
  const targetUnits = inlineUnitAliases(targetUnitsExpressionType.unit);

  const targetUnitsMultiplier = multiplyUnitMultipliers(targetUnits);
  const targetMultiplierConversionRate = targetUnitsData.div(
    targetUnitsMultiplier
  );

  const returnTypeDivider = multiplyUnitMultipliersIfNeedsEnforcing(
    inlineUnitAliases(returnExpressionType.unit)
  );
  const conversionRate = targetMultiplierConversionRate.mul(returnTypeDivider);

  const sourceUnits = inlineUnitAliases(
    (await expressionType.reducedToLowest()).unit
  );

  return Dimension.automapValues(
    realm.utils,
    [expressionType],
    [expressionValue],
    convertUnits(
      targetUnits,
      sourceUnits,
      conversionRate,
      Value.defaultValue(expressionType)
    )
  );
};

export const getValue: DirectiveImpl<AST.AsDirective>['getValue'] = async (
  realm,
  root
): Promise<ValueTypes.Value> => {
  const [, expression, unitsExpression] = root.args;
  const expressionType = realm.getTypeAt(expression);

  if (expressionType.errorCause) {
    return UnknownValue;
  }
  const reducedToLowest = await expressionType.reducedToLowest();
  if (reducedToLowest.trendOf) {
    return getNumberValue(
      realm,
      root,
      reducedToLowest.trendOf,
      expression,
      unitsExpression
    );
  }

  return getNumberValue(
    realm,
    root,
    expressionType,
    expression,
    unitsExpression
  );
};

export const as: DirectiveImpl<AST.AsDirective> = {
  getType,
  getValue,
};

function representsPercentage(
  unitExpr: AST.Expression | AST.GenericIdentifier
): unitExpr is AST.GenericIdentifier {
  // Parser only uses "generic-identifier" to represent percentage here
  return unitExpr.type === 'generic-identifier';
}
