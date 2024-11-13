import {
  count,
  firstOrUndefined,
  fromGeneratorPromise,
  trace,
} from '@decipad/generator-utils';
import { isColumnLike } from './ColumnLike';
import type { ValueGeneratorFunction } from './ValueGenerator';
import { columnValueToResultValue } from '../utils/columnValueToResultValue';
import { lowLevelGet } from './lowLevelGet';
import type { PromiseOrType } from '@decipad/utils';
import { once } from '@decipad/utils';
import { getResultGenerator } from '../utils/getResultGenerator';
import { lowLowLevelGet } from './lowLowLevelGet';
import { ColumnBase } from './ColumnBase';
import type { Dimension, Result, Value } from '@decipad/language-interfaces';
import { ResultMetadataColumn } from 'libs/language-interfaces/src/Result';

type TGeneratorColumn = Value.ColumnLikeValue & Value.LowLevelMinimalTensor;

export class GeneratorColumn extends ColumnBase implements TGeneratorColumn {
  private gen: PromiseOrType<ValueGeneratorFunction>;
  private desc: string;

  public meta: undefined | (() => undefined | ResultMetadataColumn);

  constructor(
    gen: PromiseOrType<ValueGeneratorFunction>,
    meta: undefined | (() => ResultMetadataColumn | undefined),
    desc: string
  ) {
    super();
    this.gen = gen;
    this.meta = meta;
    this.desc = desc;
  }

  async getDimensions(): Promise<Dimension[]> {
    const contents = await firstOrUndefined((await this.gen)());

    return [
      { dimensionLength: once(async () => this.rowCount()) },
      ...(isColumnLike(contents) ? await contents.dimensions() : []),
    ];
  }

  async getGetData(): Promise<Result.OneResult> {
    return columnValueToResultValue(this);
  }

  private async at(index: number): Promise<Result.OneResult | undefined> {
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

  async atIndex(i: number): Promise<Value.Value | undefined> {
    return firstOrUndefined(this.values(i, i + 1));
  }
  async getRowCount(): Promise<number> {
    return count(this.values());
  }

  values(start = 0, end = Infinity) {
    return fromGeneratorPromise(this.asyncValues(start, end));
  }

  private async asyncValues(start = 0, end = Infinity) {
    return trace((await this.gen)(start, end), this.desc);
  }

  static fromGenerator(
    gen: (start?: number, end?: number) => AsyncGenerator<Value.Value>,
    meta: undefined | (() => ResultMetadataColumn | undefined),
    desc: string
  ) {
    return new GeneratorColumn(gen, meta, desc);
  }
}
