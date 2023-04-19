import { generate } from '@decipad/generator-utils';
import { getDefinedPromise } from '@decipad/utils';
import { ColumnLike } from './ColumnLike';

/* eslint-disable no-underscore-dangle */
export class MappedColumn<TValue> implements ColumnLike<TValue> {
  readonly map: number[];
  readonly source: ColumnLike<TValue>;

  constructor(col: ColumnLike<TValue>, map: number[]) {
    this.source = col;
    this.map = map;
  }

  values(): AsyncGenerator<TValue> {
    let index = -1;
    const stopAt = this.map.length - 1;
    return generate<TValue>((done): Promise<TValue> => {
      index += 1;
      if (index === stopAt) {
        done();
      }
      return getDefinedPromise(this.source.atIndex(this.map[index]));
    });
  }

  async rowCount() {
    return Math.min(this.map.length, await this.source.rowCount());
  }

  atIndex(index: number) {
    return this.source.atIndex(this.map[index]);
  }

  static fromColumnAndMap<TV>(
    column: ColumnLike<TV>,
    map: number[]
  ): MappedColumn<TV> {
    return new MappedColumn(column, map);
  }
}
