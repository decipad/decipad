import { getDefined } from '@decipad/utils';
import uniqBy from 'lodash.uniqby';
import { produce, enableMapSet } from 'immer';

import { Value, Column } from '../interpreter/Value';
import { OneResult } from '../interpreter/interpreter-types';
import { Type } from '..';
import { linearizeType } from './common';
import { getInstanceof } from '../utils';

enableMapSet();

interface Dimension {
  dimensionName: string | null;
  dimensionLength: number;
}

export class DimensionalValue {
  column: Column;
  dimension: Dimension;

  constructor(column: Column, dimension: Dimension) {
    this.column = column;
    this.dimension = dimension;
  }

  static fromColAndDim(column: Column, dimensionName: string | null) {
    return new DimensionalValue(column, {
      dimensionName,
      dimensionLength: column.rowCount,
    });
  }
}

type OperationFunction = (...furtherValue: Value[]) => Value;
type Operation = {
  fn: OperationFunction;
  args: (DimensionalValue | Hypercube)[];
};

export class Hypercube implements Value {
  readonly initialValue: DimensionalValue | Hypercube;
  readonly operations: Operation[];

  constructor(
    initialValue: DimensionalValue | Hypercube,
    operations: Operation[]
  ) {
    this.initialValue = initialValue;
    this.operations = operations;
  }

  get dimensions(): Dimension[] {
    const dimObjectsOf = (x: DimensionalValue | Hypercube): Dimension[] =>
      x instanceof Hypercube ? x.dimensions : [x.dimension];

    return [
      ...dimObjectsOf(this.initialValue),
      ...this.operations.flatMap((o) => o.args.flatMap(dimObjectsOf)),
    ];
  }

  get uniqueDimensions() {
    return uniqBy(this.dimensions, 'dimensionName');
  }

  append(fn: OperationFunction, args: (DimensionalValue | Hypercube)[]) {
    return new Hypercube(this, [{ fn, args }]);
  }

  static fromColumn(column: Column, type: Type) {
    const linearTypes = linearizeType(type);

    const dimensions = (function recurse(
      value: Column,
      index: number
    ): Dimension[] {
      const thisType = linearTypes[index];

      const thisDim = {
        dimensionLength: value.rowCount,
        dimensionName: thisType.indexedBy,
      };
      if (thisType.cellType?.cellType) {
        const firstCell = getInstanceof(value.values[0], Column);
        return [thisDim, ...recurse(firstCell, index + 1)];
      } else {
        return [thisDim];
      }
    })(column, 0);

    const hc = Object.create(
      new Hypercube({ dimensions: [] } as unknown as Column, []),
      {
        dimensions: {
          value: dimensions,
        },
      }
    );

    hc.lowLevelGet = (...keys: number[]) => {
      let cursor: Value = column;
      while (keys.length) {
        const key = getDefined(keys.shift());
        cursor = getInstanceof(cursor, Column).values[key];
      }
      return cursor;
    };

    return hc;
  }

  lowLevelGet(...keys: number[]): Value {
    let keyIndex = 0;
    const getNextKey = (value: DimensionalValue | Hypercube): Value => {
      if (value instanceof DimensionalValue) {
        return value.column.values[getDefined(keys[keyIndex++])];
      } else {
        const keysWeNeed = value.dimensions.length;
        const start = keyIndex;
        keyIndex += keysWeNeed;
        return value.lowLevelGet(...keys.slice(start, keyIndex));
      }
    };

    let result = getNextKey(this.initialValue);

    for (const { fn, args } of this.operations) {
      const fnArgs = [result, ...args.map(getNextKey)];
      result = fn(...fnArgs);
    }

    return result;
  }

  /**
   * Turn into a column
   */
  asColumn() {
    const dims = uniqBy(this.dimensions, 'dimensionName');

    const recurse = (
      dims: Dimension[],
      coordinates: Map<string, number>
    ): Value => {
      if (dims.length > 0) {
        const [firstDim, ...restDims] = dims;
        return Column.fromValues(
          Array.from({ length: firstDim.dimensionLength }, (_, i) => {
            const furtherCoordinates = produce(coordinates, (cursor) => {
              cursor.set(getDefined(firstDim.dimensionName), i);
            });
            return recurse(restDims, furtherCoordinates);
          })
        );
      } else {
        return this.get(coordinates);
      }
    };

    return recurse(dims, new Map());
  }

  /**
   * Resolves a scalar value given some coordinates
   */
  get(coordinates: Map<string, number>) {
    if (coordinates.size !== this.uniqueDimensions.length) {
      throw new Error(
        `panic: not enough keys: given ${[
          ...coordinates.keys(),
        ]} and wanted ${this.uniqueDimensions.map((d) => d.dimensionName)}`
      );
    }

    const linearArgs = this.dimensions.map((dimVal) =>
      getDefined(
        coordinates.get(
          getDefined(dimVal.dimensionName, 'not supported: null indices')
        )
      )
    );

    return this.lowLevelGet(...linearArgs);
  }

  /** Materialize a multi-dimensional hypercube wholesale. Needed to implement the Value interface */
  getData() {
    const dims = uniqBy(this.dimensions, 'dimensionName');

    const recurse = (
      dims: Dimension[],
      coordinates: Map<string, number>
    ): OneResult => {
      if (dims.length > 0) {
        const [firstDim, ...restDims] = dims;
        return Array.from(
          { length: firstDim.dimensionLength },
          (_, i) =>
            recurse(
              restDims,
              produce(coordinates, (cursor) => {
                cursor.set(
                  getDefined(
                    firstDim.dimensionName,
                    'null dimension names not supported for now'
                  ),
                  i
                );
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
