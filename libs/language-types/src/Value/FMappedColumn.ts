import {
  count,
  firstOrUndefined,
  from,
  fromGeneratorPromise,
  map,
  memoizing,
  slice,
} from '@decipad/generator-utils';
import type { GenericResultGenerator, OneResult } from '../Result';
import { isColumnLike, type ColumnLikeValue } from './ColumnLike';
import type { Value } from './Value';
import type { Dimension } from '../Dimension';
import { lowLevelGet } from './lowLevelGet';
import type { PromiseOrType } from '@decipad/utils';
import { getDefined } from '@decipad/utils';
import { resultToValue } from '../utils';
import type { SerializedType } from '../SerializedType';
import { buildResult } from '../utils/buildResult';

const MAX_GENERATOR_MEMO_ELEMENTS = 10_000;

type MapFunction<T = OneResult> = (
  value: T,
  index: number,
  previous?: T
) => PromiseOrType<OneResult>;

export class FMappedColumn<T = OneResult> implements ColumnLikeValue {
  private gen: PromiseOrType<GenericResultGenerator<T>>;
  private map: MapFunction<T>;
  private type: SerializedType;
  private memo: undefined | Array<Value>;
  private partialMemo: undefined | boolean;

  constructor(
    gen: PromiseOrType<GenericResultGenerator<T>>,
    type: SerializedType,
    map: MapFunction<T>
  ) {
    this.gen = gen;
    this.type = type;
    this.map = map;
  }
  indexToLabelIndex?: ((index: number) => Promise<number>) | undefined;
  async dimensions(): Promise<Dimension[]> {
    const contents = await firstOrUndefined((await this.gen)());

    if (isColumnLike(contents)) {
      return [
        { dimensionLength: await this.rowCount() },
        ...(await contents.dimensions()),
      ];
    } else {
      return [{ dimensionLength: await this.rowCount() }];
    }
  }

  async getData(): Promise<OneResult> {
    const gen = await this.gen;
    return (start = 0, end = Infinity) => map(gen(start, end), this.map);
  }

  async lowLevelGet(...keys: number[]) {
    return lowLevelGet(await this.atIndex(keys[0]), keys.slice(1));
  }

  async atIndex(i: number): Promise<Value | undefined> {
    if (this.memo && i < this.memo.length) {
      return this.memo[i];
    }
    return firstOrUndefined(this.values(i, i + 1));
  }
  async rowCount(): Promise<number> {
    return count(this.values());
  }

  values(start = 0, end = Infinity) {
    return fromGeneratorPromise(this.asyncValues(start, end));
  }

  private async asyncValues(
    start = 0,
    end = Infinity
  ): Promise<AsyncGenerator<Value>> {
    if (
      this.memo != null &&
      (end < this.memo.length || !getDefined(this.partialMemo))
    ) {
      return slice(from(this.memo), start, end);
    }
    console.log('asyncValuesL map', this.map);
    return slice(
      memoizing(
        map((await this.gen)(), async (r, i, previous) =>
          resultToValue(buildResult(this.type, await this.map(r, i, previous)))
        ),
        (all, partial) => {
          this.memo = all;
          this.partialMemo = partial;
        },
        MAX_GENERATOR_MEMO_ELEMENTS
      ),
      start,
      end
    );
  }

  static fromGeneratorAndType(
    gen: (start?: number, end?: number) => AsyncGenerator<OneResult>,
    type: SerializedType,
    mapFn: MapFunction
  ) {
    return new FMappedColumn(gen, type, mapFn);
  }
}
