import { getDefined } from '@decipad/utils';
import { uniqBy } from 'lodash';

import { Value, Column } from '../interpreter/Value';
import { OneResult } from '../interpreter/interpreter-types';
import { produce, enableMapSet } from 'immer';

enableMapSet();

export class DimensionalValue {
  dimensionName: string | null;
  column: Column;
  get dimensionLength() {
    return this.column.rowCount;
  }

  constructor(column: Column, dimensionName: string | null) {
    this.column = column;
    this.dimensionName = dimensionName;
  }
}

type OperationFunction = (...furtherValue: Value[]) => Value;
type Operation = {
  fn: OperationFunction;
  args: DimensionalValue[];
};

export class Hypercube implements Value {
  initialValue: DimensionalValue;
  operations: Operation[];

  constructor(initialValue: DimensionalValue, operations: Operation[]) {
    this.initialValue = initialValue;
    this.operations = operations;
  }

  get dimensionsObjects() {
    return [
      this.initialValue,
      ...this.operations.flatMap((d) => d.args.map((a) => a)),
    ];
  }

  get dimensionsArray() {
    return [
      this.initialValue.dimensionName,
      ...this.operations.flatMap((d) => d.args.map((a) => a.dimensionName)),
    ];
  }

  get dimensions() {
    return new Set(this.dimensionsArray);
  }

  append(fn: OperationFunction, args: DimensionalValue[]) {
    return new Hypercube(
      this.initialValue,
      this.operations.concat({ fn, args })
    );
  }

  appendMultiD(fn: OperationFunction, args: DimensionalValue[]) {
    const newOps = [...this.operations, { fn, args }];
    return new Hypercube(this.initialValue, newOps);
  }

  _get(...keys: number[]) {
    let keyIndex = 0;
    const getNextKey = (value: DimensionalValue) =>
      value.column.values[getDefined(keys[keyIndex++])];

    let result = getNextKey(this.initialValue);

    for (const { fn, args } of this.operations) {
      const fnArgs = [result, ...args.map(getNextKey)];
      result = fn(...fnArgs);
    }

    return result;
  }

  get(dimensionsToIndices: Map<string, number>) {
    if (dimensionsToIndices.size != this.dimensions.size) {
      throw new Error(
        'not enough keys: given ' +
          [...dimensionsToIndices.keys()] +
          ' and wanted ' +
          [...this.dimensions.keys()]
      );
    }

    const linearArgs = this.dimensionsArray.map((dimVal) =>
      getDefined(
        dimensionsToIndices.get(
          getDefined(dimVal, 'not supported: null indices')
        )
      )
    );

    return this._get(...linearArgs);
  }

  getData() {
    const dims = uniqBy(this.dimensionsObjects, 'dimensionName');

    const recurse = (
      dims: DimensionalValue[],
      cursor: Map<string, number>
    ): OneResult => {
      if (dims.length > 0) {
        const [firstDim, ...restDims] = dims;
        return Array.from(
          { length: firstDim.dimensionLength },
          (_, i) =>
            recurse(
              restDims,
              produce(cursor, (c) => {
                c.set(firstDim.dimensionName!, i);
              })
            ) as number[]
        );
      } else {
        return this.get(cursor).getData();
      }
    };

    return recurse(dims, new Map());
  }
}
