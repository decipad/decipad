import { getDefined } from '@decipad/utils';
import uniqBy from 'lodash.uniqby';
import { produce, enableMapSet } from 'immer';

import { Type } from '../type';
import { Value, Column } from '.';
import { OneResult } from '../interpreter/interpreter-types';
import { getInstanceof } from '../utils';
import { linearizeType } from '../dimtools/common';

enableMapSet();

interface Dimension {
  dimensionId: string | number;
  dimensionLength: number;
}

interface HypercubeLike {
  lowLevelGet: (...indices: number[]) => Value;
  dimensions: Dimension[];
}

export const uniqDimensions = (dimensions: Dimension[]) =>
  uniqBy(dimensions, 'dimensionId');

export class DimensionalValue implements HypercubeLike {
  value: Value;
  dimensions: Dimension[];

  constructor(column: Value, ...dimensions: Dimension[]) {
    this.value = column;
    this.dimensions = dimensions;
  }

  static fromColAndDim(column: Column, dimensionId: string | number) {
    return new DimensionalValue(column, {
      dimensionId,
      dimensionLength: column.rowCount,
    });
  }

  static fromValue(value: Value, type: Type) {
    const linearTypes = linearizeType(type);

    const dimensions = type.cellType
      ? (function recurse(value: Column, index: number): Dimension[] {
          const thisType = linearTypes[index];

          const thisDim = {
            dimensionLength: value.rowCount,
            dimensionId: thisType.indexedBy ?? index,
          };
          if (thisType.cellType?.cellType) {
            const firstCell = getInstanceof(value.values[0], Column);
            return [thisDim, ...recurse(firstCell, index + 1)];
          } else {
            return [thisDim];
          }
        })(value as Column, 0)
      : [];

    return new DimensionalValue(value, ...dimensions);
  }

  lowLevelGet(...keys: number[]) {
    if (keys.length !== this.dimensions.length) {
      throw new Error(
        `panic: needed ${this.dimensions.length} keys, got ${keys.length} keys`
      );
    }
    let cursor: Value = this.value;
    while (keys.length) {
      const key = getDefined(keys.shift());
      cursor = getInstanceof(cursor, Column).values[key];
    }
    return cursor;
  }

  materialize() {
    return this.value.getData();
  }
}

function getAt(hc: HypercubeLike, coordinates: Map<string | number, number>) {
  const uniqueDimensions = uniqDimensions(hc.dimensions);
  if (coordinates.size !== uniqueDimensions.length) {
    throw new Error(
      `panic: not enough keys: given ${[
        ...coordinates.keys(),
      ]} and wanted ${uniqueDimensions.map((d) => d.dimensionId)}`
    );
  }

  const linearArgs = hc.dimensions.map((dimVal) =>
    getDefined(coordinates.get(dimVal.dimensionId))
  );

  return hc.lowLevelGet(...linearArgs);
}

type OperationFunction = (...furtherValue: Value[]) => Value;
type Operation = {
  fn: OperationFunction;
  args: HypercubeLike[];
};

export class Hypercube implements HypercubeLike {
  readonly initialValue: HypercubeLike | null;
  readonly operations: Operation[];

  constructor(initialValue: HypercubeLike | null, operations: Operation[]) {
    this.initialValue = initialValue;
    this.operations = operations;
  }

  get dimensions(): Dimension[] {
    const dimsOf = (x: HypercubeLike | null) => x?.dimensions ?? [];

    return [
      ...dimsOf(this.initialValue),
      ...this.operations.flatMap((o) => o.args.flatMap(dimsOf)),
    ];
  }

  append(fn: OperationFunction, args: HypercubeLike[]) {
    return new Hypercube(this, [{ fn, args }]);
  }

  static fromFunctionCall(fn: OperationFunction, args: HypercubeLike[]) {
    return new Hypercube(null, [
      {
        fn,
        args,
      },
    ]);
  }

  lowLevelGet(...keys: number[]): Value {
    let keyIndex = 0;
    const getNextKey = (value: HypercubeLike): Value => {
      const keysWeNeed = value.dimensions.length;
      const start = keyIndex;
      keyIndex += keysWeNeed;
      return value.lowLevelGet(...keys.slice(start, keyIndex));
    };

    let result = this.initialValue ? [getNextKey(this.initialValue)] : [];

    for (const { fn, args } of this.operations) {
      const fnArgs = result.concat(args.map(getNextKey));
      result = [fn(...fnArgs)];
    }

    return getDefined(result[0], 'lowLevelGet called with no initial value');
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

export function hypercubeLikeToValue(hc: HypercubeLike): Value {
  const dims = uniqDimensions(hc.dimensions);

  const recurse = (
    dims: Dimension[],
    coordinates: Map<string | number, number>
  ): Value => {
    if (dims.length > 0) {
      const [firstDim, ...restDims] = dims;
      return Column.fromValues(
        Array.from({ length: firstDim.dimensionLength }, (_, i) => {
          const furtherCoordinates = produce(coordinates, (cursor) => {
            cursor.set(firstDim.dimensionId, i);
          });
          return recurse(restDims, furtherCoordinates);
        })
      );
    } else {
      return getAt(hc, coordinates);
    }
  };

  return recurse(dims, new Map());
}
