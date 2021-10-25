import { getDefined } from '@decipad/utils';
import { dequal } from 'dequal';
import { immerable } from 'immer';

export interface OneDimensional {
  indexId: string;
  values: string[];
}

type ValueType = string;
type NestedValue = ValueType | ValueType | NestedValue[];

// NEXT: Fix this
type Materializer = (cursor: readonly number[]) => ValueType;

export interface Dimension {
  indexName: string;
  indexLength: number;
}

export class MultiDimensional {
  [immerable] = true;

  dimensions: Dimension[] = [];
  materialize: Materializer;

  get cardinality() {
    return this.dimensions.length;
  }

  private constructor(dimensions: Dimension[], func: Materializer) {
    this.dimensions = dimensions;
    this.materialize = func;
  }

  [Symbol.for('nodejs.util.inspect.custom')]() {
    if (this.dimensions.length === 0) {
      return `MultiDimensional(${this.materialize([])})`;
    }
    return `MultiDimensional(${this.dimensions
      .map((d) => `${d.indexLength} ${d.indexName}`)
      .join(', ')})`;
  }

  static fromScalar(value: ValueType) {
    return new MultiDimensional([], () => value);
  }

  static from1D({ indexId, values }: OneDimensional) {
    return new MultiDimensional(
      [{ indexName: indexId, indexLength: values.length }],
      ([nth]) => {
        return values[nth];
      }
    );
  }

  static fromNested(dimensions: Dimension[], nestedValues: NestedValue) {
    return new MultiDimensional(dimensions, (cursor) => {
      return (function readNested(
        nestedValues: NestedValue,
        ...cursor: number[]
      ): ValueType {
        const [index, ...rest] = cursor;

        if (rest.length === 0) {
          return nestedValues[index] as ValueType;
        }
        return readNested(nestedValues[index], ...rest);
      })(nestedValues, ...cursor);
    });
  }

  static fromND(dimensions: Dimension[], linearizedValues: ValueType[]) {
    return new MultiDimensional(dimensions, (cursor) => {
      let index = 0;

      const c = Array.from(cursor);

      let widthOfPreviousRow = 1;
      while (c.length) {
        index += getDefined(c.pop()) * widthOfPreviousRow;
        widthOfPreviousRow *= dimensions[c.length].indexLength;
      }

      return linearizedValues[index];
    });
  }

  static fromCall(
    op: (s: string) => string,
    opArg: MultiDimensional
  ): MultiDimensional {
    return new MultiDimensional(opArg.dimensions, (cursor) => {
      const upstream = opArg.materialize(cursor);

      return op(upstream);
    });
  }

  static fromCall2(
    op: (...s: ValueType[]) => ValueType,
    opArg1: MultiDimensional,
    opArg2: MultiDimensional,
    _expectedCardinalities = [1, 1]
  ): MultiDimensional {
    if (dequal(opArg1.dimensions, opArg2.dimensions)) {
      // Same dimensions
      return new MultiDimensional(opArg1.dimensions, (cursor) => {
        const upstream1 = opArg1.materialize(cursor);
        const upstream2 = opArg2.materialize(cursor);

        return op(upstream1, upstream2);
      });
    } else {
      // (TODO: for now, assuming both are 1D or 0D)
      const [dimLeft] = opArg1.dimensions;
      const [dimRight] = opArg2.dimensions;

      // One of the dims is 0D -- for each 1D, operate with the 0D
      if (dimRight == null) {
        return new MultiDimensional([dimLeft], (indexLeft) => {
          const upstream1 = opArg1.materialize(indexLeft);
          const upstream2 = opArg2.materialize([]);

          return op(upstream1, upstream2);
        });
      } else if (dimLeft == null) {
        return new MultiDimensional([dimRight], (indexRight) => {
          const upstream1 = opArg1.materialize([]);
          const upstream2 = opArg2.materialize(indexRight);

          return op(upstream1, upstream2);
        });
      }

      const commonDim = opArg1.dimensions.find((dimLeft) =>
        opArg2.dimensions.some((dimRight) => dequal(dimLeft, dimRight))
      );
      if (commonDim != null) {
        // There's a common dimension!

        // TODO this assumes op(3D, 1D) just for the test
        return new MultiDimensional(
          opArg1.dimensions,
          ([indexLeft1, indexLeft2]) => {
            return op(
              opArg1.materialize([indexLeft1, indexLeft2]),
              opArg2.materialize([indexLeft2])
            );
          }
        );
      }

      // Both are 1D - for each 1D operate with the other 1D
      return new MultiDimensional(
        [dimLeft, dimRight],
        ([indexLeft, indexRight]) => {
          return op(
            opArg1.materialize([indexLeft]),
            opArg2.materialize([indexRight])
          );
        }
      );
    }
  }

  materializeAll() {
    if (this.dimensions.length === 0) {
      return this.materialize([]) as ValueType;
    }

    /** Gets mutated and passed to all materialize functions */
    const cursor: number[] = [];

    const recurse = (dimensions: Dimension[]): ValueType[] | ValueType => {
      const [firstDim, ...furtherDims] = dimensions;
      if (firstDim == null) {
        return this.materialize(cursor) as ValueType;
      }

      const out: ValueType[] = [];

      cursor.push(0);
      const lastDim = cursor.length - 1;

      for (; cursor[lastDim] < firstDim.indexLength; cursor[lastDim] += 1) {
        out.push(recurse(furtherDims) as ValueType);
      }

      cursor.pop();

      return out;
    };

    return recurse(this.dimensions);
  }
}
