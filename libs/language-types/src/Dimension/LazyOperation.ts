/* eslint-disable no-underscore-dangle */
import { getDefined, zip } from '@decipad/utils';
import type { MinimalTensor, Value } from '../Value';
import { isColumnLike } from '../Value';
import type { Type } from '../Type';
import { implementColumnLike } from '../utils/implementColumnLike';
import type { DimensionId, OperationFunction } from './types';
import { uniqDimensions } from './uniqDimensions';
import type { Dimension } from './Dimension';
import type { ContextUtils } from '../ContextUtils';
import { getHypercubeArg } from './getHypercubeArg';

export type HypercubeArg = [arg: Value, argDimensionIds: DimensionId[]];
export type HypercubeArgLoose = [
  arg: Value,
  dimensionLike: DimensionId[] | Type
];

type TLazyOperation = MinimalTensor;

/**
 * Represents an operation and X amount of arguments. It's used to represent
 * operations without using RAM to represent results.
 *
 * Instead, getData() is used to materialize the data.
 */
const LazyOperation = implementColumnLike(
  class LazyOperation implements TLazyOperation {
    readonly op: OperationFunction;
    readonly args: HypercubeArg[];
    private _uniqDimensions: [DimensionId[], Dimension[]] | undefined;

    constructor(op: OperationFunction, args: HypercubeArg[]) {
      this.op = op;
      this.args = args;
    }

    async uniqDimensions(): Promise<[DimensionId[], Dimension[]]> {
      if (!this._uniqDimensions) {
        this._uniqDimensions = await uniqDimensions(this.args);
      }

      return this._uniqDimensions;
    }

    async dimensionIds(): Promise<DimensionId[]> {
      return (await this.uniqDimensions())[0];
    }

    async dimensions() {
      const retDimensions: Dimension[] = [];
      const seenDimensionIds = new Set<DimensionId>();

      for (const [arg, argDimIds] of this.args) {
        if (!isColumnLike(arg)) continue;

        for (const [argDim, dimId] of zip(
          // eslint-disable-next-line no-await-in-loop
          await arg.dimensions(),
          argDimIds
        )) {
          if (!seenDimensionIds.has(dimId)) {
            retDimensions.push(argDim);
          }
        }
      }

      return retDimensions;
    }

    setDimensions() {
      throw new Error('not implemented');
    }

    async lowLevelGet(...keys: number[]): Promise<Value> {
      if ((await this.dimensions()).length !== keys.length) {
        throw new Error('panic: mismatched dimensions in core lazy operation');
      }

      console.trace('LazyOperation.lowLevelGet', keys);

      const operationArgs = await Promise.all(
        this.args.map(async ([arg, argDimIds]): Promise<Value> => {
          if (isColumnLike(arg)) {
            // Key indices match dimensions indices
            const keysForThisArg = await Promise.all(
              argDimIds.map(async (argDim) => {
                const whichKey = (await this.dimensionIds()).indexOf(argDim);

                return getDefined(
                  keys[whichKey],
                  'index out of bounds in core lazy operation'
                );
              })
            );

            return arg.lowLevelGet(...keysForThisArg);
          } else {
            return Promise.resolve(arg);
          }
        })
      );

      return this.op(operationArgs);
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
  const lazyOperation = new LazyOperation(op, args);
  const dimensionCount = (await lazyOperation.dimensions()).length;
  console.log('createLazyOperationBase', dimensionCount);
  if (dimensionCount > 0) {
    return lazyOperation;
  } else {
    return lazyOperation.lowLevelGet();
  }
};

export const createLazyOperation = async (
  utils: ContextUtils,
  op: OperationFunction,
  argValues: Value[],
  argTypes: Type[]
) => {
  const args = zip(argValues, argTypes).map(getHypercubeArg(utils));
  return createLazyOperationBase(op, args);
};
