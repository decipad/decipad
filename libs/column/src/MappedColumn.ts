import { empty, generate } from '@decipad/generator-utils';
import { getDefined, getDefinedPromise } from '@decipad/utils';
import { ColumnLike } from './ColumnLike';

/* eslint-disable no-underscore-dangle */
export class MappedColumn<TValue> implements ColumnLike<TValue> {
  readonly map: number[];
  readonly source: ColumnLike<TValue>;

  constructor(col: ColumnLike<TValue>, map: number[]) {
    this.source = col;
    this.map = map;
  }

  values(start = 0, end = Infinity): AsyncGenerator<TValue> {
    let index = start - 1;
    const stopAt = Math.min(this.map.length, end) - 1;
    if (index > stopAt) {
      return empty();
    }
    return generate<TValue>((done): Promise<TValue> => {
      index += 1;
      if (index === stopAt) {
        done();
      }
      const pos = getDefined(this.map[index], `no map at position ${index}`);
      return getDefinedPromise(
        this.source.atIndex(pos),
        `no value at position ${pos}`
      );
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
