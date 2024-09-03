import type { DeepNonNullable } from 'utility-types';
import { SuperArrayBuffer } from './SuperArrayBuffer';

export interface WriteSerializedColumnOptions {
  pageSize?: number;
}

export type AllWriteSerializedColumnOptions =
  DeepNonNullable<WriteSerializedColumnOptions>;

const defaults: AllWriteSerializedColumnOptions = {
  pageSize: 1024 * 10,
};

export class GrowableDataView implements DataView {
  private buf: SuperArrayBuffer;
  private dataViews: DataView[] = [];
  private options: AllWriteSerializedColumnOptions;

  get byteOffset() {
    return 0;
  }

  constructor(
    buffer: SuperArrayBuffer,
    options: WriteSerializedColumnOptions = defaults
  ) {
    this.buf = buffer;
    this.options = { ...defaults, ...options };
  }

  get buffer(): ArrayBuffer {
    return this.buf;
  }

  public seal(size: number): ArrayBuffer {
    return this.buf.slice(0, size);
  }

  get [Symbol.toStringTag](): string {
    return `GrowableDataView<${this.buf.byteLength}>`;
  }
  get byteLength(): number {
    return this.buf.byteLength;
  }

  getDataView(byteOffset: number, byteLength: number): DataView {
    return this.buf.getDataView(byteOffset, byteLength);
  }

  getFloat32(byteOffset: number, littleEndian?: boolean): number {
    return this.getDataView(byteOffset, 4).getFloat32(byteOffset, littleEndian);
  }
  getFloat64(byteOffset: number, littleEndian?: boolean): number {
    return this.getDataView(byteOffset, 8).getFloat64(byteOffset, littleEndian);
  }
  getInt8(byteOffset: number): number {
    return this.getDataView(byteOffset, 1).getInt8(byteOffset);
  }
  getInt16(byteOffset: number, littleEndian?: boolean): number {
    return this.getDataView(byteOffset, 2).getInt16(byteOffset, littleEndian);
  }
  getInt32(byteOffset: number, littleEndian?: boolean): number {
    return this.getDataView(byteOffset, 4).getInt32(byteOffset, littleEndian);
  }
  getUint8(byteOffset: number): number {
    return this.getDataView(byteOffset, 1).getUint8(byteOffset);
  }
  getUint16(byteOffset: number, littleEndian?: boolean): number {
    return this.getDataView(byteOffset, 2).getUint16(byteOffset, littleEndian);
  }
  getUint32(byteOffset: number, littleEndian?: boolean): number {
    return this.getDataView(byteOffset, 4).getUint32(byteOffset, littleEndian);
  }
  getBigInt64(byteOffset: number, littleEndian?: boolean | undefined): bigint {
    return this.getDataView(byteOffset, 8).getBigInt64(
      byteOffset,
      littleEndian
    );
  }
  getBigUint64(byteOffset: number, littleEndian?: boolean | undefined): bigint {
    return this.getDataView(byteOffset, 8).getBigUint64(
      byteOffset,
      littleEndian
    );
  }

  setFloat32(
    byteOffset: number,
    value: number,
    littleEndian?: boolean | undefined
  ): void {
    this.getDataView(byteOffset, 4).setFloat32(byteOffset, value, littleEndian);
  }
  setFloat64(
    byteOffset: number,
    value: number,
    littleEndian?: boolean | undefined
  ): void {
    this.getDataView(byteOffset, 8).setFloat64(byteOffset, value, littleEndian);
  }
  setInt8(byteOffset: number, value: number): void {
    this.getDataView(byteOffset, 1).setInt8(byteOffset, value);
  }
  setInt16(
    byteOffset: number,
    value: number,
    littleEndian?: boolean | undefined
  ): void {
    this.getDataView(byteOffset, 2).setInt16(byteOffset, value, littleEndian);
  }
  setInt32(
    byteOffset: number,
    value: number,
    littleEndian?: boolean | undefined
  ): void {
    this.getDataView(byteOffset, 4).setInt32(byteOffset, value, littleEndian);
  }
  setUint8(byteOffset: number, value: number): void {
    this.getDataView(byteOffset, 1).setUint8(byteOffset, value);
  }
  setUint16(
    byteOffset: number,
    value: number,
    littleEndian?: boolean | undefined
  ): void {
    this.getDataView(byteOffset, 2).setUint16(byteOffset, value, littleEndian);
  }
  setUint32(
    byteOffset: number,
    value: number,
    littleEndian?: boolean | undefined
  ): void {
    this.getDataView(byteOffset, 4).setUint32(byteOffset, value, littleEndian);
  }
  setBigInt64(
    byteOffset: number,
    value: bigint,
    littleEndian?: boolean | undefined
  ): void {
    this.getDataView(byteOffset, 8).setBigInt64(
      byteOffset,
      value,
      littleEndian
    );
  }
  setBigUint64(
    byteOffset: number,
    value: bigint,
    littleEndian?: boolean | undefined
  ): void {
    this.getDataView(byteOffset, 8).setBigUint64(
      byteOffset,
      value,
      littleEndian
    );
  }
}
