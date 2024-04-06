import { slice } from '@decipad/generator-utils';
import type { ColumnLike } from './ColumnLike';

export class FilteredColumnStream<TValue> implements ColumnLike<TValue> {
  readonly map: ColumnLike<boolean>;
  readonly sourceColumn: ColumnLike<TValue>;

  constructor(col: ColumnLike<TValue>, map: ColumnLike<boolean>) {
    this.sourceColumn = col;
    this.map = map;
  }

  async *values(start = 0, end = Infinity) {
    let cursor = -1;

    const sourceGen = this.sourceColumn.values();
    for await (const b of this.map.values()) {
      const next = await sourceGen.next();
      if (b) {
        cursor += 1;
        if (cursor < start || cursor >= end) {
          continue;
        }
        yield next.value;
      }
      if (next.done || cursor >= end) {
        return;
      }
    }
  }

  static fromColumnAndMap<TV>(
    column: ColumnLike<TV>,
    map: ColumnLike<boolean>
  ): FilteredColumnStream<TV> {
    return new FilteredColumnStream(column, map);
  }

  async rowCount() {
    let rowCount = 0;
    for await (const b of this.map.values()) {
      if (b) {
        rowCount += 1;
      }
    }
    return rowCount;
  }

  async atIndex(wantedIndex: number): Promise<TValue> {
    return (
      await (await slice(this.values(), wantedIndex, wantedIndex + 1)).next()
    ).value;
  }
}
