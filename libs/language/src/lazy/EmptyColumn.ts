/* eslint-disable no-underscore-dangle */
import { Dimension } from '.';
import { Value } from '../value';
import { implementColumnLike } from './LazyAtIndex';
import { MinimalTensor } from './types';

/**
 * Sometimes we may access `.values[0]` of a column to figure out its dimensionality.
 * But some columns are empty!
 *
 * This class deals with that. To represent an empty column, you create one of these.
 * Column.fromValues() returns this when given dimension information and zero values
 */
export const EmptyColumn = implementColumnLike(
  class EmptyColumn implements MinimalTensor {
    readonly _dimensions: Dimension[];
    readonly sortOrder: number;

    constructor(dimensions: Dimension[], sortOrder = 0) {
      this._dimensions = [{ dimensionLength: 0 }, ...dimensions];
      this.sortOrder = sortOrder;
    }

    async dimensions() {
      return Promise.resolve(this._dimensions);
    }

    setDimensions() {
      throw new Error('not implemented');
    }

    async lowLevelGet(): Promise<Value> {
      throw new Error('panic: Attempting to access an empty column');
    }

    async indexToLabelIndex(): Promise<number> {
      throw new Error(
        'panic: Attempting to get source index on an empty column'
      );
    }
  }
);
