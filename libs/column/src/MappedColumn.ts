import { empty, from, generate, slice } from '@decipad/generator-utils';
import { getDefined } from '@decipad/utils';
import type { ColumnLike } from './ColumnLike';

/* eslint-disable no-underscore-dangle */
export class MappedColumn<TValue> implements ColumnLike<TValue> {
  readonly map: number[];
  readonly source: ColumnLike<TValue>;
  private cache: Promise<Array<TValue>> | undefined;

  constructor(col: ColumnLike<TValue>, map: number[]) {
    this.source = col;
    this.map = map;
  }

  #values(start = 0, end = Infinity): AsyncGenerator<TValue> {
    if (this.map.length < 1) {
      return empty();
    }
    let index = start - 1;
    const stopAt = Math.min(this.map.length, end) - 1;
    if (index > stopAt) {
      return empty();
    }
    return generate(async (done) => {
      index += 1;
      if (index > stopAt) {
        return done;
      }
      const pos = getDefined(this.map[index], `no map at position ${index}`);
      return this.source.atIndex(pos) as TValue;
    });
  }

  #cacheAndYieldValues(start = 0, end = Infinity): AsyncGenerator<TValue> {
    // console.log('cacheAndYieldValues', start, end);
    const toBeCached: Array<TValue> | undefined =
      start === 0 && end === Infinity ? [] : undefined;

    let done: ((value: TValue[]) => void) | undefined;
    if (toBeCached) {
      this.cache = new Promise<TValue[]>((resolve) => {
        done = resolve;
      });
    }

    if (toBeCached) {
      // eslint-disable-next-line @typescript-eslint/no-this-alias
      const self = this;
      return (async function* generateValues() {
        for await (const value of self.#values(start, end)) {
          toBeCached?.push(value);
          yield value;
        }
        if (toBeCached != null && done != null) {
          done(toBeCached);
        }
      })();
    }
    return this.#values(start, end);
  }

  values(start = 0, end = Infinity): AsyncGenerator<TValue> {
    if (this.cache) {
      return slice(from(this.cache), start, end);
    }
    return this.#cacheAndYieldValues(start, end);
  }

  async rowCount() {
    return Math.min(this.map.length, await this.source.rowCount());
  }

  async atIndex(index: number) {
    const pos = this.map[index];
    if (pos == null) {
      return undefined;
    }
    return this.source.atIndex(pos);
  }

  static fromColumnAndMap<TV>(
    column: ColumnLike<TV>,
    map: number[]
  ): MappedColumn<TV> {
    return new MappedColumn(column, map);
  }
}
