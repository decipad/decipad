import { ColumnLike } from './ColumnLike';
import { from, slice } from '@decipad/generator-utils';

function cachingAndYieldingValues<T>(column: ColumnLike<T>) {
  let cache: Promise<Array<T>> | undefined;

  const originalValues = column.values.bind(column);

  return async function* cacheAndYieldValues(
    start = 0,
    end = Infinity
  ): AsyncGenerator<T> {
    if (cache) {
      yield* slice(from(cache), start, end);
      return;
    }
    // console.log('cacheAndYieldValues', start, end);
    const toBeCached: Array<T> | undefined =
      start === 0 && end === Infinity ? [] : undefined;

    let done: ((value: T[]) => void) | undefined;
    if (toBeCached) {
      cache = new Promise<T[]>((resolve) => {
        done = resolve;
      });
    }

    if (toBeCached) {
      for await (const value of originalValues(start, end)) {
        toBeCached?.push(value);
        yield value;
      }
      if (toBeCached != null && done != null) {
        done(toBeCached);
      }
      return;
    }
    yield* originalValues(start, end);
  };
}

export class ColumnBase<T> implements ColumnLike<T> {
  constructor() {
    this.values = cachingAndYieldingValues(this);
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  atIndex(_i: number): Promise<T | undefined> {
    throw new Error('Method not implemented.');
  }
  rowCount(): number | Promise<number> {
    throw new Error('Method not implemented.');
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  values(_start: number, _end: number): AsyncGenerator<T> {
    throw new Error('Method not implemented.');
  }
}
