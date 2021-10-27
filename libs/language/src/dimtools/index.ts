import { allMatch, getDefined, getInstanceof } from '../utils';
import { Type, build as t } from '../type';
import * as Value from '../interpreter/Value';
import { getReductionPlan } from './getReductionPlan';
import {
  arrayOfOnes,
  validateCardinalities,
  compareDimensions,
  getFirstToReduce,
} from './common';
import { sortTypeDimensions, sortValueDimensions } from './dimsort';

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
  return recurse(
    argTypes.map((type) =>
      type.cellType ? sortTypeDimensions(firstIndex, type) : type
    )
  );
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

  function recurse(argTypes: Type[], argValues: Value.Value[]): Value.Value {
    // When an argument is higher-dimensional than expected,
    // the result of the call is also higher dimensional.
    // To achieve this we essentially do .map(fargs => recurse(fargs))
    const [, whichToReduce] = getReductionPlan(argTypes, expectedCardinalities);
    const firstToReduce = getFirstToReduce(whichToReduce, argValues);

    if (!firstToReduce) {
      return mapFn(argValues);
    }

    const length = getInstanceof(firstToReduce, Value.Column).rowCount;

    const reducedTypes = argTypes.map((type, argIndex) => {
      if (whichToReduce[argIndex]) {
        return getDefined(type.cellType);
      } else {
        return type;
      }
    });

    return Value.Column.fromValues(
      Array.from({ length }, (_, rowIndex) => {
        const reducedArguments = argValues.map((arg, argIndex) => {
          if (whichToReduce[argIndex]) {
            return getInstanceof(arg, Value.Column).values[rowIndex];
          } else {
            return arg;
          }
        });

        return recurse(reducedTypes, reducedArguments);
      })
    );
  }

  const [firstIndex] = getReductionPlan(argTypes, expectedCardinalities);

  return recurse(
    argTypes.map((type) =>
      type.cellType ? sortTypeDimensions(firstIndex, type) : type
    ),
    argValues.map((value, i) =>
      argTypes[i].cellType
        ? sortValueDimensions(
            firstIndex,
            argTypes[i],
            getInstanceof(value, Value.Column)
          )
        : value
    )
  );
};
