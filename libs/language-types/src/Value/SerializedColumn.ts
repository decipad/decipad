/* eslint-disable no-underscore-dangle */
import {
  count,
  firstOrUndefined,
  from,
  fromGeneratorPromise,
  map,
  memoizing,
  slice,
} from '@decipad/generator-utils';
import type { Dimension } from '../Dimension';
import type {
  GenericResultGenerator,
  OneResult,
  ResultGenerator,
} from '../Result';
import type { ColumnLikeValue } from './ColumnLike';
import type { Value } from './Value';
import type { SerializedType } from '../SerializedType';
import { typedResultToValue } from '../utils/typedResultToValue';
import { deserializeType } from '../Type';
import { lowLevelGet } from './lowLevelGet';

export interface SerializedColumnCodec<T extends OneResult> {
  decode(buffer: DataView): [T, number]; // returns the decoded value and the number of bytes read
  encode(data: DataView, value: T): number; // returns the number of bytes written
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getResultGenerator = (_data: OneResult): ResultGenerator => {
  throw new Error('Method not implemented.');
};

export class SerializedColumn<T extends OneResult> implements ColumnLikeValue {
  private typedResultToValue: Promise<(result: OneResult) => Value>;
  private codec: SerializedColumnCodec<T>;
  private buffer: ArrayBuffer;
  private _dimensions: Dimension[];
  private _allData: T[] | undefined;

  constructor(
    type: SerializedType,
    codec: SerializedColumnCodec<T>,
    buffer: ArrayBuffer,
    dimensions: Dimension[]
  ) {
    this.typedResultToValue = typedResultToValue(deserializeType(type));
    this.codec = codec;
    this.buffer = buffer;
    this._dimensions = dimensions;
  }
  async getData(): Promise<GenericResultGenerator<T>> {
    return (start = 0, end = Infinity) => {
      return slice(this.allDataNow(), start, end);
    };
  }

  private allDataNow(): AsyncGenerator<T> {
    const { buffer } = this;
    const { codec } = this;
    if (this._allData) {
      return from(this._allData);
    }
    return memoizing(
      (async function* serializedColumnAllData() {
        let offset = 0;
        while (offset < buffer.byteLength) {
          const [value, bytesRead] = codec.decode(new DataView(buffer, offset));
          offset += bytesRead;
          yield value;
        }
      })(),
      (all) => {
        this._allData = all;
      }
    );
  }

  async lowLevelGet(...keys: number[]): Promise<Value> {
    return lowLevelGet(await this.atIndex(keys[0]), keys.slice(1));
  }

  async dimensions(): Promise<Dimension[]> {
    return Promise.resolve(this._dimensions);
  }

  values(
    start?: number | undefined,
    end?: number | undefined
  ): AsyncGenerator<Value> {
    return fromGeneratorPromise(
      (async () =>
        map(
          await getResultGenerator(await this.getData())(start, end),
          await this.typedResultToValue
        ))()
    );
  }

  async atIndex(i: number): Promise<Value | undefined> {
    const v = await firstOrUndefined(slice(this.allDataNow(), i, i + 1));
    if (v != null) {
      return (await this.typedResultToValue)(v);
    }
    return v;
  }

  rowCount(): number | Promise<number> {
    return count(this.allDataNow());
  }
}
