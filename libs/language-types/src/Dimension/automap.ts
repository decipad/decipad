import { map } from '@decipad/generator-utils';
import { getDefined, type PromiseOrType } from '@decipad/utils';
import type { ContextUtils } from '../ContextUtils';
import type { Type } from '../Type';
import { buildType as t } from '../Type';
import {
  arrayOfOnes,
  findFirstInValidCardinality,
  findFirstValidCardinality,
  getCardinality,
} from './cardinality';
import { deLinearizeType, linearizeType } from './linearizeType';
import { groupTypesByDimension } from './groupTypesByDimension';
import type { Value } from '../Value/Value';
import { createLazyOperation } from './LazyOperation';
import { getReductionPlan } from './getReductionPlan';
import { getColumnLike } from '../Value/ColumnLike';
import { Column } from '../Value';
import { isPendingType } from '../Type/checks';

// Minor hack: use the automaptypes function to retrieve the arg types
// Better solution: Make Hypercube type-aware and pass the types from there.
const hackilyReduceArgTypes = async (
  ctx: ContextUtils,
  argTypes: Type[],
  expectedCardinalities: number[]
) => {
  let argTypesLowerDims: Type[] = [];
  await automapTypes(
    ctx,
    argTypes,
    (argTypesFromMapTypes) => {
      argTypesLowerDims = argTypesFromMapTypes;

      // Just satisfying mapFn protocol, nothing to see here
      return t.nothing();
    },
    [expectedCardinalities]
  );

  return argTypesLowerDims;
};

/**
 * Takes a function expects a certain cardinality in each argument,
 * and arguments that might have a higher cardinality. Higher cardinality
 * arguments are looped over, constructing a result that's higher dimension.
 *
 * Examples:
 * [a, b] calls the function with (a, b)
 * [[a], [b]] calls the function with (a, b)
 * [[a, b], [c, d]] calls the function with (a, c) and (b, d)
 * */
export const automapTypes = async (
  ctx: ContextUtils,
  argTypes: Type[],
  mapFn: (types: Type[]) => Type | Promise<Type>,
  availableCardinalities = [arrayOfOnes(argTypes.length)]
): Promise<Type> => {
  // pending is contagious
  {
    const pending = argTypes.find(isPendingType);
    if (pending) {
      return pending;
    }
  }

  const matchedCardinality = findFirstValidCardinality(
    argTypes,
    availableCardinalities
  );

  if (!matchedCardinality) {
    return getDefined(
      findFirstInValidCardinality(argTypes, availableCardinalities)
    ).expected(t.column(t.anything()));
  }

  if (matchedCardinality.every((c) => c === 1)) {
    // all cardinalities are the same
    // Expand dimensions by returning the union of all arguments' dims
    const linearTypedArgs = argTypes.map(linearizeType);
    const correctlyDimensionedArgs = linearTypedArgs.map((types, typeIndex) => {
      const targetDimension = matchedCardinality[typeIndex];
      const targetDimensionIndex = types.length - targetDimension;
      return types[targetDimensionIndex];
    });

    // pending is contagious
    {
      const pending = correctlyDimensionedArgs.find(isPendingType);
      if (pending) {
        return pending;
      }
    }

    const allDimensions = groupTypesByDimension(
      ctx,
      ...linearTypedArgs.map((item, typeIndex) => {
        const targetDimension = matchedCardinality[typeIndex];
        return item.slice(0, -targetDimension);
      })
    );

    const composedType = deLinearizeType([
      ...allDimensions.map((t) => t[0]),
      await mapFn(correctlyDimensionedArgs),
    ]);

    return composedType;
  } else {
    const whichToReduce = getReductionPlan(argTypes, matchedCardinality);

    if (whichToReduce.every((w) => w === false)) {
      // Reduce nothing -- input dimensions are correct
      return mapFn(argTypes);
    } else {
      return t.impossible(
        'Operating upon multiple dimensional values is not supported yet'
      );
    }
  }
};

export const automapValues = async (
  ctx: ContextUtils,
  argTypes: Type[],
  argValues: Value[],
  mapFn: (
    values: Value[],
    types: Type[],
    ctx: ContextUtils
  ) => PromiseOrType<Value>,
  availableCardinalities = [arrayOfOnes(argValues.length)]
): Promise<Value> => {
  const matchedCardinality = findFirstValidCardinality(
    argTypes,
    availableCardinalities
  );

  console.log(
    'automapValues: matchedCardinality',
    argValues,
    matchedCardinality
  );

  if (!matchedCardinality) {
    throw new Error('panic: one or more cardinalities are too low');
  }

  if (matchedCardinality.every((c) => c === 1)) {
    const reducedArgTypes = await hackilyReduceArgTypes(
      ctx,
      argTypes,
      matchedCardinality
    );
    const mapFnAndTypes = async (values: Value[]) => {
      return mapFn(values, reducedArgTypes, ctx);
    };

    return createLazyOperation(ctx, mapFnAndTypes, argValues, argTypes);
  } else {
    const whichToReduce = getReductionPlan(argTypes, matchedCardinality);

    if (whichToReduce.every((doReduce) => doReduce === false)) {
      // Reduce nothing -- input dimensions are correct
      return mapFn(argValues, argTypes, ctx);
    } else {
      throw new Error(
        'panic: Operating upon multiple dimensional values is not supported yet'
      );
    }
  }
};

export const automapTypesForReducer = async (
  argType: Type,
  mapFn: (types: Type[]) => Type | Promise<Type>
): Promise<Type> => {
  const matchedCardinality = findFirstValidCardinality([argType], [[2]]);
  if (!matchedCardinality) {
    return getDefined(findFirstInValidCardinality([argType], [[2]])).expected(
      t.column(t.anything())
    );
  }

  if (getCardinality(argType) === 2) {
    return mapFn([argType]);
  } else if (argType.cellType != null) {
    return t.column(
      await automapTypesForReducer(argType.cellType, mapFn),
      argType.indexedBy
    );
  } else {
    throw new Error('panic: unreachable');
  }
};

export const automapValuesForReducer = async (
  argType: Type,
  argValue: Value,
  utils: ContextUtils,
  mapFn: (
    values: Value[],
    types: Type[],
    utils: ContextUtils
  ) => PromiseOrType<Value>
): Promise<Value> => {
  console.log('automapValuesForReducer');
  const matchedCardinality = findFirstValidCardinality([argType], [[2]]);
  if (!matchedCardinality) {
    throw new Error('panic: cardinality is too low');
  }

  const cardinality = getCardinality(argType);
  if (cardinality === 2) {
    return mapFn([argValue], [argType], utils);
  } else {
    const argCol = getColumnLike(
      argValue,
      'reducers always take columnar arguments'
    );
    // TODO: replace with a more efficient implementation that uses OneResult results
    return Column.fromGenerator((start?: number, end?: number) => {
      return map(argCol.values(start, end), async (v) => {
        return automapValuesForReducer(
          await argType.reduced(),
          getColumnLike(v),
          utils,
          mapFn
        );
      });
    });
  }
};
