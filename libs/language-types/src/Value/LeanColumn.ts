import {
  count,
  firstOrUndefined,
  from,
  fromGeneratorPromise,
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

const MAX_GENERATOR_MEMO_ELEMENTS = 10_000;

export class LeanColumn implements ColumnLikeValue {
  private gen: PromiseOrType<ResultGenerator>;
  private memo: undefined | Array<Value>;
  private partialMemo: undefined | boolean;

  constructor(gen: PromiseOrType<ResultGenerator>) {
    this.gen = gen;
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
    return this.gen;
  }

  async lowLevelGet(...keys: number[]) {
    return lowLevelGet(await this.atIndex(keys[0]), keys.slice(1)).catch(
      (err) => {
        console.error('GeneratorColumn lowLevelGet error', err, this.gen);
        throw err;
      }
    );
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
      return slice(from(this.memo), start, end);
    }
    return slice(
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
    );
  }

  static fromGenerator(
    gen: (start?: number, end?: number) => AsyncGenerator<Value>
  ) {
    return new GeneratorColumn(gen);
  }
}
