import { SuperArrayBuffer } from './SuperArrayBuffer';

export class GrowableDataView implements DataView {
  private buf: SuperArrayBuffer;

  get byteOffset() {
    return 0;
  }

  constructor(buffer: SuperArrayBuffer = new SuperArrayBuffer()) {
    this.buf = buffer;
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
    return this.getDataView(byteOffset, 4).getFloat32(0, littleEndian);
  }
  getFloat64(byteOffset: number, littleEndian?: boolean): number {
    return this.getDataView(byteOffset, 8).getFloat64(0, littleEndian);
  }
  getInt8(byteOffset: number): number {
    return this.getDataView(byteOffset, 1).getInt8(0);
  }
  getInt16(byteOffset: number, littleEndian?: boolean): number {
    return this.getDataView(byteOffset, 2).getInt16(0, littleEndian);
  }
  getInt32(byteOffset: number, littleEndian?: boolean): number {
    return this.getDataView(byteOffset, 4).getInt32(0, littleEndian);
  }
  getUint8(byteOffset: number): number {
    return this.getDataView(byteOffset, 1).getUint8(0);
  }
  getUint16(byteOffset: number, littleEndian?: boolean): number {
    return this.getDataView(byteOffset, 2).getUint16(0, littleEndian);
  }
  getUint32(byteOffset: number, littleEndian?: boolean): number {
    return this.getDataView(byteOffset, 4).getUint32(0, littleEndian);
  }
  getBigInt64(byteOffset: number, littleEndian?: boolean | undefined): bigint {
    return this.getDataView(byteOffset, 8).getBigInt64(
      byteOffset,
      littleEndian
    );
  }
  getBigUint64(byteOffset: number, littleEndian?: boolean | undefined): bigint {
    return this.getDataView(byteOffset, 8).getBigUint64(0, littleEndian);
  }

  setFloat32(
    byteOffset: number,
    value: number,
    littleEndian?: boolean | undefined
  ): void {
    this.getDataView(byteOffset, 4).setFloat32(0, value, littleEndian);
  }
  setFloat64(
    byteOffset: number,
    value: number,
    littleEndian?: boolean | undefined
  ): void {
    this.getDataView(byteOffset, 8).setFloat64(0, value, littleEndian);
  }
  setInt8(byteOffset: number, value: number): void {
    this.getDataView(byteOffset, 1).setInt8(0, value);
  }
  setInt16(
    byteOffset: number,
    value: number,
    littleEndian?: boolean | undefined
  ): void {
    this.getDataView(byteOffset, 2).setInt16(0, value, littleEndian);
  }
  setInt32(
    byteOffset: number,
    value: number,
    littleEndian?: boolean | undefined
  ): void {
    this.getDataView(byteOffset, 4).setInt32(0, value, littleEndian);
  }
  setUint8(byteOffset: number, value: number): void {
    this.getDataView(byteOffset, 1).setUint8(0, value);
  }
  setUint16(
    byteOffset: number,
    value: number,
    littleEndian?: boolean | undefined
  ): void {
    this.getDataView(byteOffset, 2).setUint16(0, value, littleEndian);
  }
  setUint32(
    byteOffset: number,
    value: number,
    littleEndian?: boolean | undefined
  ): void {
    this.getDataView(byteOffset, 4).setUint32(0, value, littleEndian);
  }
  setBigInt64(
    byteOffset: number,
    value: bigint,
    littleEndian?: boolean | undefined
  ): void {
    this.getDataView(byteOffset, 8).setBigInt64(0, value, littleEndian);
  }
  setBigUint64(
    byteOffset: number,
    value: bigint,
    littleEndian?: boolean | undefined
  ): void {
    this.getDataView(byteOffset, 8).setBigUint64(0, value, littleEndian);
  }
}
