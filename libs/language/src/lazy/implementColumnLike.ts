import { getDefined } from '@decipad/utils';
import { Class } from 'utility-types';
import { Value } from '../interpreter';
import { OneResult } from '../interpreter/interpreter-types';
import { ColumnLike } from '../interpreter/Value';
import { HypercubeAtIndex } from './HypercubeAtIndex';
import { materialize } from './materialize';
import { MinimalHypercube } from './types';

/**
 * Extend hypercube-like class `Cls` such that it implements the `ColumnLike` interface
 */
export function implementColumnLike<T extends Class<MinimalHypercube>>(Cls: T) {
  return class ColumnLikeMixin extends Cls implements ColumnLike {
    get values() {
      const values: Promise<Value>[] = [];
      for (let index = 0; index < this.rowCount; index++) {
        values.push(this.atIndex(index));
      }
      return Promise.all(values);
    }

    get rowCount() {
      const firstDim = getDefined(
        this.dimensions[0],
        'panic: getting row count from non-dimensional value'
      );
      return firstDim.dimensionLength;
    }

    async atIndex(i: number): Promise<Value> {
      if (this.dimensions.length === 1) {
        return this.lowLevelGet(i);
      } else {
        return new HypercubeAtIndex(this, i);
      }
    }

    async getData(): Promise<OneResult> {
      return materialize(this);
    }
  };
}
