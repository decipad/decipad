/* eslint-disable no-underscore-dangle */
import { getDefined } from '@decipad/utils';
import { all, from, fromGeneratorPromise } from '@decipad/generator-utils';
import { Type } from '..';
import { typeToDimensionIds } from '../dimtools/common';
import { GeneratorColumn, isColumnLike, Value, ValueGenerator } from '../value';
import { zip } from '../utils';
import { implementColumnLike } from './LazyAtIndex';
import type {
  Dimension,
  DimensionId,
  MinimalTensor,
  OperationFunction,
} from './types';

export type HypercubeArg = [arg: Value, argDimensionIds: DimensionId[]];
export type HypercubeArgLoose = [
  arg: Value,
  dimensionLike: DimensionId[] | Type
];

/**
 * Represents an operation and X amount of arguments. It's used to represent
 * operations without using RAM to represent results.
 *
 * Instead, getData() is used to materialize the data.
 */
const LazyOperation = implementColumnLike(
  class LazyOperation implements MinimalTensor {
    readonly op: OperationFunction;
    readonly args: HypercubeArg[];

    _dimensions: Dimension[];
    readonly dimensionIds: DimensionId[];

    constructor(
      op: OperationFunction,
      args: HypercubeArg[],
      dimensionIds: DimensionId[],
      dimensions: Dimension[]
    ) {
      this.op = op;
      this.args = args;
      this.dimensionIds = dimensionIds;
      this._dimensions = dimensions;
    }

    dimensions() {
      return Promise.resolve(this._dimensions);
    }

    setDimensions() {
      throw new Error('not implemented');
    }

    async _lowLevelGet(...keys: number[]): Promise<ValueGenerator> {
      if (this.dimensions.length !== keys.length) {
        throw new Error('panic: mismatched dimensions in core lazy operation');
      }

      const operationArgs = this.args.map(([arg, argDimIds]): Value => {
        if (isColumnLike(arg)) {
          // Key indices match dimensions indices
          const keysForThisArg = argDimIds.map((argDim) => {
            const whichKey = this.dimensionIds.findIndex(
              (myDim) => myDim === argDim
            );

            return getDefined(
              keys[whichKey],
              'index out of bounds in core lazy operation'
            );
          });

          return GeneratorColumn.fromGenerator(() =>
            arg.lowLevelGet(...keysForThisArg)
          );
        } else {
          return arg;
        }
      });

      return from([await this.op(operationArgs)]);
    }

    lowLevelGet(...keys: number[]) {
      return fromGeneratorPromise(this._lowLevelGet(...keys));
    }
  }
);

/**
 * Hypercubes can be 0-dimensional, but when using as a Value we don't want
 * this flexibility.
 */

export const createLazyOperationBase = async (
  op: OperationFunction,
  args: HypercubeArg[]
): Promise<Value> => {
  const [dimensionIds, dimensions] = await uniqDimensions(args);

  const lazyOperation = new LazyOperation(op, args, dimensionIds, dimensions);
  const dimensionCount = (await lazyOperation.dimensions()).length;
  console.log('dimension count', dimensionCount);
  if (dimensionCount > 0) {
    return lazyOperation;
  } else {
    if (dimensionCount === 0) {
      return (await all(lazyOperation.lowLevelGet()))[0];
    }
    return GeneratorColumn.fromGenerator(() => lazyOperation.lowLevelGet());
  }
};

export const createLazyOperation = async (
  op: OperationFunction,
  argValues: Value[],
  argTypes: Type[]
) => {
  const args = zip(argValues, argTypes).map(getHypercubeArg);
  return createLazyOperationBase(op, args);
};

export const getHypercubeArg = ([value, dimsOrType]: HypercubeArgLoose) => {
  const dims = Array.isArray(dimsOrType)
    ? dimsOrType
    : typeToDimensionIds(dimsOrType);
  return [value, dims] as HypercubeArg;
};

export const uniqDimensions = async (
  args: HypercubeArg[]
): Promise<[DimensionId[], Dimension[]]> => {
  const retDimensions = new Map<DimensionId, Dimension>();

  for (const [arg, argDimIds] of args) {
    if (!isColumnLike(arg)) continue;

    // eslint-disable-next-line no-await-in-loop
    for (const [argDim, dimId] of zip(await arg.dimensions(), argDimIds)) {
      if (!retDimensions.has(dimId)) {
        retDimensions.set(dimId, argDim);
      }
    }
  }

  return [[...retDimensions.keys()], [...retDimensions.values()]];
};
