import {
  count,
  firstOrUndefined,
  from,
  fromGeneratorPromise,
  memoizing,
  slice,
  trace,
} from '@decipad/generator-utils';
import type { OneResult } from '../Result';
import { isColumnLike, type ColumnLikeValue } from './ColumnLike';
import type { Value } from './Value';
import type { ValueGeneratorFunction } from './ValueGenerator';
import type { Dimension } from '../Dimension';
import { columnValueToResultValue } from '../utils/columnValueToResultValue';
import { lowLevelGet } from './lowLevelGet';
import type { PromiseOrType } from '@decipad/utils';
import { getDefined } from '@decipad/utils';
import type { LowLevelMinimalTensor } from './LowLevelMinimalTensor';
import { getResultGenerator } from '../utils/getResultGenerator';
import { lowLowLevelGet } from './lowLowLevelGet';

type TGeneratorColumn = ColumnLikeValue & LowLevelMinimalTensor;

const MAX_GENERATOR_MEMO_ELEMENTS = 10_000;

export class GeneratorColumn implements TGeneratorColumn {
  private gen: PromiseOrType<ValueGeneratorFunction>;
  private memo: undefined | Array<Value>;
  private partialMemo: undefined | boolean;
  private desc: string;

  constructor(gen: PromiseOrType<ValueGeneratorFunction>, desc: string) {
    this.gen = gen;
    this.desc = desc;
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
    return columnValueToResultValue(this);
  }

  private async at(index: number): Promise<OneResult | undefined> {
    return firstOrUndefined(
      getResultGenerator(await this.getData())(index, index + 1)
    );
  }

  async lowLowLevelGet(...keys: number[]) {
    return lowLowLevelGet(await this.at(keys[0]), keys.slice(1));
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

  private async asyncValues(start = 0, end = Infinity) {
    if (
      this.memo != null &&
      (end < this.memo.length || !getDefined(this.partialMemo))
    ) {
      return trace(slice(from(this.memo), start, end), this.desc);
    }
    return trace(
      slice(
        memoizing(
          (await this.gen)(),
          (all, partial) => {
            this.memo = all;
            this.partialMemo = partial;
          },
          MAX_GENERATOR_MEMO_ELEMENTS
        ),
        start,
        end
      ),
      this.desc
    );
  }

  static fromGenerator(
    gen: (start?: number, end?: number) => AsyncGenerator<Value>,
    desc: string
  ) {
    return new GeneratorColumn(gen, desc);
  }
}
