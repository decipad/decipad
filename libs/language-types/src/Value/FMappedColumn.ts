import {
  count,
  firstOrUndefined,
  from,
  fromGeneratorPromise,
  map,
  memoizing,
  slice,
} from '@decipad/generator-utils';
import type { OneResult, ResultGenerator } from '../Result';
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

type MapFunction = (value: OneResult, index: number) => Promise<OneResult>;

export class FMappedColumn implements ColumnLikeValue {
  private gen: PromiseOrType<ResultGenerator>;
  private map: MapFunction;
  private type: SerializedType;
  private memo: undefined | Array<Value>;
  private partialMemo: undefined | boolean;

  constructor(
    gen: PromiseOrType<ResultGenerator>,
    type: SerializedType,
    map: MapFunction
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
    console.log('lowLevelGet', keys);
    return lowLevelGet(await this.atIndex(keys[0]), keys.slice(1));
  }

  async atIndex(i: number): Promise<Value | undefined> {
    console.log('atIndex', i);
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
    console.log('asyncValues', start, end);
    if (
      this.memo != null &&
      (end < this.memo.length || !getDefined(this.partialMemo))
    ) {
      return slice(from(this.memo), start, end);
    }
    return slice(
      memoizing(
        map((await this.gen)(), (r) =>
          resultToValue(buildResult(this.type, r))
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
