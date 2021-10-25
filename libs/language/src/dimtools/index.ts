import { allMatch, getDefined, getInstanceof } from '../utils';
import { Type, build as t } from '../type';
import * as Values from '../interpreter/Value';
import { getReductionPlan } from './getReductionPlan';
import {
  arrayOfOnes,
  validateCardinalities,
  compareDimensions,
  getFirstToReduce,
} from './common';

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

  // TODO does not recurse
  const indexNames = argTypes.map((t) => t.indexedBy);

  function recurse(argTypes: Type[]): Type {
    // When an argument is higher-dimensional than expected,
    // the result of the call is also higher dimensional.
    // To achieve this we essentially do .map(fargs => recurse(fargs))
    const whichToReduce = getReductionPlan(
      argTypes,
      expectedCardinalities,
      indexNames
    );
    const firstToReduce = getFirstToReduce(whichToReduce, argTypes);

    if (!firstToReduce) {
      return mapFn(argTypes);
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

  return recurse(argTypes);
};

// Extremely symmetrical with the above function
export const automapValues = (
  argTypes: Type[],
  argValues: Values.Value[],
  mapFn: (values: Values.Value[]) => Values.Value,
  expectedCardinalities = arrayOfOnes(argValues.length)
): Values.Value => {
  if (!validateCardinalities(argValues, expectedCardinalities)) {
    throw new Error('panic: one or more cardinalities are too low');
  }

  // TODO does not recurse
  const indexNames = argTypes.map((t) => t.indexedBy);

  function recurse(argTypes: Type[], argValues: Values.Value[]): Values.Value {
    // When an argument is higher-dimensional than expected,
    // the result of the call is also higher dimensional.
    // To achieve this we essentially do .map(fargs => recurse(fargs))
    const whichToReduce = getReductionPlan(
      argTypes,
      expectedCardinalities,
      indexNames
    );

    const firstToReduce = getFirstToReduce(whichToReduce, argValues);

    if (!firstToReduce) {
      return mapFn(argValues);
    }

    const length = getInstanceof(firstToReduce, Values.Column).rowCount;

    // TODO maybe the type system can fill this out?
    const reducedTypes = argTypes.map((type, argIndex) => {
      if (whichToReduce[argIndex]) {
        return getDefined(type.cellType);
      } else {
        return type;
      }
    });

    return Values.Column.fromValues(
      Array.from({ length }, (_, rowIndex) => {
        const reducedArguments = argValues.map((arg, argIndex) => {
          if (whichToReduce[argIndex]) {
            return getInstanceof(arg, Values.Column).values[rowIndex];
          } else {
            return arg;
          }
        });

        return recurse(reducedTypes, reducedArguments);
      })
    );
  }

  return recurse(argTypes, argValues);
};
