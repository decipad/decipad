import {
  count,
  first,
  firstOrUndefined,
  from,
  fromGeneratorPromise,
  map,
  slice,
  trace,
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
import type { LowLevelMinimalTensor } from './LowLevelMinimalTensor';
import { lowLowLevelGet } from './lowLowLevelGet';

type TLeanColumn = ColumnLikeValue & LowLevelMinimalTensor;

export class LeanColumn implements TLeanColumn {
  private gen: PromiseOrType<ResultGenerator>;
  private type: SerializedType;
  private memo: undefined | Array<Value>;
  private partialMemo: undefined | boolean;
  private desc: string;

  constructor(
    gen: PromiseOrType<ResultGenerator>,
    type: SerializedType,
    desc: string
  ) {
    this.gen = gen;
    this.type = type;
    this.desc = desc;
  }
  async dimensions(): Promise<Dimension[]> {
    const contents = await firstOrUndefined((await this.gen)());

    if (isColumnLike(contents)) {
      return [
        { dimensionLength: async () => this.rowCount() },
        ...(await contents.dimensions()),
      ];
    } else {
      return [{ dimensionLength: async () => this.rowCount() }];
    }
  }

  async getData(): Promise<OneResult> {
    return this.gen;
  }

  async lowLowLevelGet(...keys: number[]): Promise<OneResult> {
    return lowLowLevelGet(await this.at(keys[0]), keys.slice(1));
  }

  private async at(index: number): Promise<OneResult | undefined> {
    return first((await this.gen)(index, index + 1));
  }

  async lowLevelGet(...keys: number[]) {
    return lowLevelGet(await this.atIndex(keys[0]), keys.slice(1));
  }

  async atIndex(i: number): Promise<Value | undefined> {
    // console.log('atIndex', i);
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
      return trace(slice(from(this.memo), start, end), this.desc);
    }
    return trace(
      map((await this.gen)(start, end), (r) =>
        resultToValue(buildResult(this.type, r))
      ),
      this.desc
    );
  }

  static fromGeneratorAndType(
    gen: (start?: number, end?: number) => AsyncGenerator<OneResult>,
    type: SerializedType,
    desc = `LeanColumn.fromGeneratorAndType(${gen.name}, ${type.kind})`
  ) {
    return new LeanColumn(gen, type, desc);
  }
}
