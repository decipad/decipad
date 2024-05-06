import type { DeepNonNullable } from 'utility-types';
import type { OneResult } from '../Result';
import type { SerializedType } from '../SerializedType';
import { getResultGenerator } from '../utils/getResultGenerator';
import type { ColumnLikeValue } from './ColumnLike';

export interface WriteSerializedColumnOptions {
  pageSize?: number;
  maxElementSize?: number;
  maxTotalByteLength?: number;
}

export type AllWriteSerializedColumnOptions =
  DeepNonNullable<WriteSerializedColumnOptions>;

const defaults: AllWriteSerializedColumnOptions = {
  pageSize: 1024 * 10,
  maxElementSize: 1024,
  maxTotalByteLength: 1_073_741_824,
};

export type WriteSerializedColumnEncoder<T extends OneResult> = (
  buffer: DataView,
  value: T
) => number; // returns the number of bytes written

export class WriteSerializedColumn<T extends OneResult>
  implements ColumnLikeValue
{
  private type: SerializedType;
  private encoder: WriteSerializedColumnEncoder<T>;
  private source: ColumnLikeValue;
  private options: AllWriteSerializedColumnOptions;

  constructor(
    type: SerializedType,
    encoder: WriteSerializedColumnEncoder<T>,
    source: ColumnLikeValue,
    options: WriteSerializedColumnOptions = {}
  ) {
    this.type = type;
    this.encoder = encoder;
    this.source = source;
    this.options = { ...defaults, ...options };
  }
  values(start?: number, end?: number) {
    return this.source.values(start, end);
  }
  async atIndex(i) {
    return this.source.atIndex(i);
  }
  async rowCount() {
    return this.source.rowCount();
  }
  async getData(): Promise<OneResult> {
    return this.source.getData();
  }
  async lowLevelGet(...keys: number[]) {
    return this.source.lowLevelGet(...keys);
  }
  async dimensions() {
    return this.source.dimensions();
  }
  async serialize(): Promise<ArrayBuffer> {
    const { maxElementSize, pageSize, maxTotalByteLength } = this.options;
    const data = getResultGenerator(await this.source.getData());
    const result = new ArrayBuffer(this.options.pageSize, {
      maxByteLength: maxTotalByteLength,
    });
    if (!result.resizable) {
      throw new Error(
        "You have an outdated browser, please update. If you're using Firefox, please use another browser"
      );
    }

    let offset = 0;
    for await (const value of data()) {
      while (offset + maxElementSize > result.byteLength) {
        result.resize(result.byteLength + pageSize);
      }
      const buffer = new DataView(result, offset);
      offset += this.encoder(buffer, value as T);
    }
    return result.slice(0, offset);
  }
}
