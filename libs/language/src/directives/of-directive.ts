import { AST } from '..';
import { automapTypes } from '../dimtools';
import { Type } from '../type';
import { getIdentifierString, getOfType } from '../utils';
import { Directive, GetTypeCtx } from './types';

const cleanAST = (...args: AST.Node[]) =>
  [
    args[0] as AST.Expression,
    getIdentifierString(getOfType('generic-identifier', args[1])),
  ] as const;

export async function getType(
  _: AST.Expression,
  { infer }: GetTypeCtx,
  args,
): Promise<Type> {
  const expr, quality] = cleanAST(...args);
  const expressionType = await infer(expr);
  if (expressionType.errorCause) {
    return expressionType;
  }
  const { unit } = expressionType.reducedToLowest();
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

export const of: Directive = {
  argCount: 2,
  getType,
  getValue,
};
