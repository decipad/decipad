import { allMatch, getDefined, zip } from '../utils';
import { Type, build as t } from '../type';
import * as Value from '../value';
import { getReductionPlan } from './getReductionPlan';
import {
  arrayOfOnes,
  validateCardinalities,
  compareDimensions,
  getFirstToReduce,
} from './common';
import { sortTypeDimensions } from './dimsort';
import { Hypercube } from '../value/hypercube';
import {
  DimensionalValue,
  hypercubeLikeToValue,
} from '../value/multidimensional-utils';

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
export const automapTypes = (
  argTypes: Type[],
  mapFn: (types: Type[]) => Type,
  expectedCardinalities = arrayOfOnes(argTypes.length)
): Type => {
  if (!validateCardinalities(argTypes, expectedCardinalities)) {
    return t.impossible('A column is required');
  }

  function recurse(argTypes: Type[]): Type {
    // When an argument is higher-dimensional than expected,
    // the result of the call is also higher dimensional.
    // To achieve this we essentially do .map(fargs => recurse(fargs))
    const [, whichToReduce] = getReductionPlan(argTypes, expectedCardinalities);
    const firstToReduce = getFirstToReduce(whichToReduce, argTypes);

    if (!firstToReduce) {
      return getDefined(mapFn(argTypes));
    }

    const argumentsToReduce = argTypes.filter((_arg, i) => whichToReduce[i]);
    if (!allMatch(argumentsToReduce, compareDimensions)) {
      return t.impossible('Mismatched column lengths');
    }

    const reducedArguments = argTypes.map((type, argIndex) => {
      if (whichToReduce[argIndex]) {
        return getDefined(type.cellType);
      } else {
        return type;
      }
    });

    return t.column(
      recurse(reducedArguments),
      getDefined(firstToReduce.columnSize),
      firstToReduce.indexedBy
    );
  }

  const [firstIndex] = getReductionPlan(argTypes, expectedCardinalities);
  return recurse(argTypes.map((type) => sortTypeDimensions(firstIndex, type)));
};

// Extremely symmetrical with the above function
export const automapValues = (
  argTypes: Type[],
  argValues: Value.Value[],
  mapFn: (values: Value.Value[]) => Value.Value,
  expectedCardinalities = arrayOfOnes(argValues.length)
): Value.Value => {
  if (!validateCardinalities(argTypes, expectedCardinalities)) {
    throw new Error('panic: one or more cardinalities are too low');
  }

  const dimensionalArgs = zip(argTypes, argValues).map(([type, value]) =>
    DimensionalValue.fromValue(value, type)
  );

  if (expectedCardinalities.every((c) => c === 1)) {
    return hypercubeLikeToValue(new Hypercube(mapFn, ...dimensionalArgs));
  } else {
    const [, whichToReduce] = getReductionPlan(argTypes, expectedCardinalities);

    if (whichToReduce.every((w) => w === false)) {
      // Reduce nothing -- input dimensions are correct
      return mapFn(dimensionalArgs.map(hypercubeLikeToValue));
    } else {
      throw new Error('Reduction not implemented');
    }
  }
};
