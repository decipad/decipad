import uniqBy from 'lodash.uniqby';
import { produce, enableMapSet } from 'immer';

import { Type } from '../type';
import { Value } from '.';
import { OneResult } from '../interpreter/interpreter-types';
import { getReductionPlan } from '../dimtools/getReductionPlan';
import {
  getAt,
  DimensionalValue,
  hypercubeLikeToValue,
} from './multidimensional-utils';

enableMapSet();

export interface Dimension {
  dimensionId: string | number;
  dimensionLength: number;
}

export interface HypercubeLike {
  lowLevelGet: (...indices: number[]) => Value;
  dimensions: Dimension[];
}

type OperationFunction = (values: Value[]) => Value;

export class Hypercube implements HypercubeLike {
  readonly op: OperationFunction;
  readonly args: HypercubeLike[];

  constructor(op: OperationFunction | null, ...args: HypercubeLike[]) {
    if (op == null) {
      op = (values) => values[0];
      if (args.length !== 1) {
        throw new Error('panic: only expected one argument');
      }
    }

    this.op = op;
    this.args = args;
  }

  get dimensions(): Dimension[] {
    return this.args.flatMap((arg) => arg.dimensions);
  }

  append(fn: OperationFunction, args: HypercubeLike[]) {
    return new Hypercube(fn, this, ...args);
  }

  lowLevelGet(...keys: number[]): Value {
    let keyIndex = 0;
    const getInner = (arg: HypercubeLike): Value => {
      const keysWeNeed = arg.dimensions.length;
      const start = keyIndex;
      keyIndex += keysWeNeed;

      return arg.lowLevelGet(...keys.slice(start, keyIndex));
    };

    const { op, args } = this;
    return op(args.map(getInner));
  }

  /**
   * Shortcut for getAt(thisHypercube, coordinates)
   */
  get(coordinates: Map<string | number, number>) {
    return getAt(this, coordinates);
  }

  /** Materialize a multi-dimensional hypercube wholesale. Needed to implement the Value interface */
  materialize() {
    const dims = uniqBy(this.dimensions, 'dimensionId');

    const recurse = (
      dims: Dimension[],
      coordinates: Map<string | number, number>
    ): OneResult => {
      if (dims.length > 0) {
        const [firstDim, ...restDims] = dims;
        return Array.from(
          { length: firstDim.dimensionLength },
          (_, i) =>
            recurse(
              restDims,
              produce(coordinates, (cursor) => {
                cursor.set(firstDim.dimensionId, i);
              })
            ) as number[]
        );
      } else {
        return this.get(coordinates).getData();
      }
    };

    return recurse(dims, new Map());
  }
}

export function createMultidimensionalOperation(
  fn: OperationFunction,
  wantedCardinalities: number[],
  argTypes: Type[],
  retType: Type,
  args: HypercubeLike[]
): HypercubeLike {
  if (wantedCardinalities.every((c) => c === 1)) {
    return new Hypercube(fn, ...args);
  }

  const [, whichToReduce] = getReductionPlan(argTypes, wantedCardinalities);

  if (whichToReduce.every((w) => w === false)) {
    // Reduce nothing -- input dimensions are correct
    const materialized = fn(args.map(hypercubeLikeToValue));
    return DimensionalValue.fromValue(materialized, retType);
  } else {
    throw new Error('Reduction not implemented');
  }
}
