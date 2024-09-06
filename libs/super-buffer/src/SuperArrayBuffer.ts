/* eslint-disable no-console */
import lodashIsArrayBuffer from 'lodash/isArrayBuffer';
import { getDefined } from '@decipad/utils';
import { DeepNonNullable } from 'utility-types';

const MAX_ARRAY_BUFFER_LENGTH = 20_000_000;

export interface SuperArrayBufferOptions {
  pageSize?: number;
}

const defaults: SuperArrayBufferOptions = {
  pageSize: MAX_ARRAY_BUFFER_LENGTH,
};

export type TSuperArrayBuffer = ArrayBuffer & DataView;

export const isArrayBuffer = (value: unknown): value is ArrayBuffer => {
  // eslint-disable-next-line no-use-before-define
  return lodashIsArrayBuffer(value) || value instanceof SuperArrayBuffer;
};

const flattenBuffers = (buffers: Array<ArrayBufferLike>): ArrayBuffer[] =>
  buffers.flatMap((buf) =>
    // eslint-disable-next-line no-use-before-define
    buf instanceof SuperArrayBuffer ? buf.constituents() : [buf]
  );

export class SuperArrayBuffer implements TSuperArrayBuffer {
  subBuffers: Array<ArrayBufferLike>;
  private dataViews: Array<DataView | undefined> = [];
  private options: DeepNonNullable<SuperArrayBufferOptions>;

  buffer: ArrayBuffer = this;
  byteOffset = 0;
  resizable = true;
  maxByteLength = Infinity;

  constructor(
    initialSubBuffers: Array<ArrayBufferLike | SuperArrayBuffer> = [],
    options: SuperArrayBufferOptions = defaults
  ) {
    if (!Array.isArray(initialSubBuffers)) {
      console.error('initialSubBuffers is not an array', initialSubBuffers);
      throw new Error('initialSubBuffers is not an array');
    }
    if (!initialSubBuffers.every(isArrayBuffer)) {
      console.error('initialMinions is not an array of ArrayBuffers');
      console.error(
        'sample:',
        (initialSubBuffers as Array<ArrayBuffer>).find((m) => !isArrayBuffer(m))
      );
      throw new Error('initialSubBuffers is not an array of ArrayBuffers');
    }

    this.subBuffers = flattenBuffers(initialSubBuffers);
    this.options = {
      ...options,
      pageSize: options.pageSize ?? MAX_ARRAY_BUFFER_LENGTH,
    };
  }

  slice(begin: number, end?: number): SuperArrayBuffer {
    const sliced = new SuperArrayBuffer(this.subBuffers);
    sliced.selfSlice(begin, end);
    return sliced;
  }

  // Array Buffer part:

  private cachedByteLength: number | undefined;
  get byteLength() {
    if (this.cachedByteLength == null) {
      this.cachedByteLength = this.realByteLength;
    }

    return this.cachedByteLength;
  }

  private get realByteLength(): number {
    return this.subBuffers.reduce(
      (carry, minion) => carry + minion.byteLength,
      0
    );
  }

  get subBufferCount(): number {
    return this.subBuffers.length;
  }

  resize(newSize: number): void {
    let missing;
    while (((missing = newSize - this.byteLength), missing > 0)) {
      const pushSize = Math.max(missing, this.options.pageSize);
      this.subBuffers.push(new ArrayBuffer(pushSize));
      // invalidate cached byte length
      this.cachedByteLength = undefined;
    }
  }

  getBufferContaining(
    byteOffset: number
  ): [ArrayBuffer | undefined, number, number] {
    // fast path for first buffer
    const [firstBuffer] = this.subBuffers;
    if (firstBuffer && byteOffset < firstBuffer.byteLength) {
      return [firstBuffer, 0, 0];
    }

    let offset = 0;
    let bufferIndex = -1;
    for (const buf of this.subBuffers) {
      bufferIndex += 1;
      const maxOffset = buf.byteLength + offset;
      if (maxOffset > byteOffset) {
        return [buf, offset, bufferIndex];
      }
      offset = maxOffset;
    }
    return [undefined, offset, bufferIndex];
  }

  getContiguous(
    byteOffset: number,
    byteLength: number,
    resize = false
  ): [ArrayBuffer, number, number] {
    const [buffer, offset, bufferIndex] = this.getBufferContaining(byteOffset);
    if (!buffer && resize) {
      this.resize(byteOffset + byteLength);
      return this.getContiguous(byteOffset, byteLength);
    }
    const relativeStartOffset = byteOffset - offset;
    const relativeEndOffset = relativeStartOffset + byteLength;
    if (relativeEndOffset <= buffer!.byteLength) {
      // required part is contiguous
      return [buffer!, relativeStartOffset, bufferIndex];
    }

    // the bytes we're looking for reside in more than one buffer,
    // which means that we need to yank the relevant bytes from the
    // the relevant buffers, put them on a new buffer and insert that
    // buffer into the sub-buffer collection
    const replacingBuffer = buffer!.slice(0, relativeStartOffset);
    this.subBuffers[bufferIndex] = replacingBuffer;

    const newIntermediaryBuffer = new Uint8Array(byteLength);
    let writeIndex = -1;

    // yank remaining bytes from current sub-buffer
    // and stick then on the new contiguous buffer
    {
      const sourceFirstBuffer = new Uint8Array(buffer!);
      const sourceMaxEndOffset = Math.min(
        relativeEndOffset,
        buffer!.byteLength - 1
      );
      let readIndex = relativeStartOffset;
      while (readIndex <= sourceMaxEndOffset) {
        writeIndex += 1;
        newIntermediaryBuffer[writeIndex] = sourceFirstBuffer[readIndex];
        readIndex += 1;
        writeIndex += 1;
      }
    }

    // if we still have pending bytes from the next sub-buffers,
    // we need to yank these and insert them on the new contiguous buffer
    let currentBufferIndex = bufferIndex + 1;
    while (writeIndex < byteLength) {
      const currentBuffer = getDefined(
        this.subBuffers[currentBufferIndex],
        `could not find buffer in pos ${currentBufferIndex}`
      );
      let readIndex = -1;
      const copyByteCount = Math.min(currentBuffer.byteLength, byteLength);
      let pendingCopyByteCount = copyByteCount;
      const currentBufferSource = new Uint8Array(currentBuffer);
      while (pendingCopyByteCount > 0) {
        readIndex += 1;
        newIntermediaryBuffer[writeIndex] = currentBufferSource[readIndex];
        pendingCopyByteCount -= 1;
        writeIndex += 1;
      }
      this.subBuffers[currentBufferIndex] = currentBuffer.slice(copyByteCount);
      currentBufferIndex += 1;
    }

    const resultBuffer = newIntermediaryBuffer.buffer;
    const newBufferPos = bufferIndex + 1;
    this.subBuffers.splice(newBufferPos, 0, resultBuffer);
    this.subBuffers = this.subBuffers.filter((buf) => buf.byteLength > 0);

    // invalidate data views
    this.dataViews = [];
    // invalidate cached byte length
    this.cachedByteLength = undefined;

    return [resultBuffer, 0, newBufferPos];
  }

  getDataView(
    byteOffset: number,
    byteLength: number,
    readOnly = false
  ): [DataView, number] {
    // ensure enough size (no-op if already big enough)
    if (!readOnly) {
      this.resize(byteOffset + byteLength);
    }

    // make sure the buffer is contiguous
    const [buffer, offset, bufferIndex] = this.getContiguous(
      byteOffset,
      byteLength,
      !readOnly
    );
    let dv = this.dataViews[bufferIndex];
    if (!dv || dv.buffer !== buffer) {
      dv = new DataView(buffer);
      this.dataViews[bufferIndex] = dv;
    }
    return [dv, offset];
  }

  get [Symbol.toStringTag](): string {
    return Object.prototype.toString.call(this.subBuffers[0]);
  }

  // Data View part:

  getFloat32(byteOffset: number, littleEndian?: boolean): number {
    const [dv, offset] = this.getDataView(byteOffset, 4, true);
    return dv.getFloat32(offset, littleEndian);
  }
  getFloat64(byteOffset: number, littleEndian?: boolean): number {
    const [dv, offset] = this.getDataView(byteOffset, 8, true);
    return dv.getFloat64(offset, littleEndian);
  }
  getInt8(byteOffset: number): number {
    const [dv, offset] = this.getDataView(byteOffset, 1, true);
    return dv.getInt8(offset);
  }
  getInt16(byteOffset: number, littleEndian?: boolean): number {
    const [dv, offset] = this.getDataView(byteOffset, 2, true);
    return dv.getInt16(offset, littleEndian);
  }
  getInt32(byteOffset: number, littleEndian?: boolean): number {
    const [dv, offset] = this.getDataView(byteOffset, 4, true);
    return dv.getInt32(offset, littleEndian);
  }
  getUint8(byteOffset: number): number {
    const [dv, offset] = this.getDataView(byteOffset, 1, true);
    return dv.getUint8(offset);
  }
  getUint16(byteOffset: number, littleEndian?: boolean): number {
    const [dv, offset] = this.getDataView(byteOffset, 2, true);
    return dv.getUint16(offset, littleEndian);
  }
  getUint32(byteOffset: number, littleEndian?: boolean): number {
    const [dv, offset] = this.getDataView(byteOffset, 4, true);
    return dv.getUint32(offset, littleEndian);
  }
  setFloat32(byteOffset: number, value: number, littleEndian?: boolean): void {
    const [dv, offset] = this.getDataView(byteOffset, 4);
    dv.setFloat32(offset, value, littleEndian);
  }
  getBigInt64(byteOffset: number, littleEndian?: boolean): bigint {
    const [dv, offset] = this.getDataView(byteOffset, 8);
    return dv.getBigInt64(offset, littleEndian);
  }
  getBigUint64(byteOffset: number, littleEndian?: boolean): bigint {
    const [dv, offset] = this.getDataView(byteOffset, 8);
    return dv.getBigUint64(offset, littleEndian);
  }

  setFloat64(byteOffset: number, value: number, littleEndian?: boolean): void {
    const [dv, offset] = this.getDataView(byteOffset, 8);
    dv.setFloat64(offset, value, littleEndian);
  }
  setInt8(byteOffset: number, value: number): void {
    const [dv, offset] = this.getDataView(byteOffset, 1);
    dv.setInt8(offset, value);
  }
  setInt16(byteOffset: number, value: number, littleEndian?: boolean): void {
    const [dv, offset] = this.getDataView(byteOffset, 2);
    dv.setInt16(offset, value, littleEndian);
  }
  setInt32(byteOffset: number, value: number, littleEndian?: boolean): void {
    const [dv, offset] = this.getDataView(byteOffset, 4);
    dv.setInt32(offset, value, littleEndian);
  }
  setUint8(byteOffset: number, value: number): void {
    const [dv, offset] = this.getDataView(byteOffset, 1);
    dv.setUint8(offset, value);
  }
  setUint16(byteOffset: number, value: number, littleEndian?: boolean): void {
    const [dv, offset] = this.getDataView(byteOffset, 2);
    dv.setUint16(offset, value, littleEndian);
  }
  setUint32(byteOffset: number, value: number, littleEndian?: boolean): void {
    const [dv, offset] = this.getDataView(byteOffset, 4);
    dv.setUint32(offset, value, littleEndian);
  }
  setBigInt64(byteOffset: number, value: bigint, littleEndian?: boolean): void {
    const [dv, offset] = this.getDataView(byteOffset, 8);
    dv.setBigInt64(offset, value, littleEndian);
  }
  setBigUint64(
    byteOffset: number,
    value: bigint,
    littleEndian?: boolean
  ): void {
    const [dv, offset] = this.getDataView(byteOffset, 8);
    dv.setBigUint64(offset, value, littleEndian);
  }

  // special

  seal(offset: number): SuperArrayBuffer {
    return this.slice(0, offset);
  }

  toUint8Array(): Uint8Array {
    const sources = this.subBuffers.map((buf) => new Uint8Array(buf));
    const target = new Uint8Array(this.byteLength);
    let offset = 0;
    for (const source of sources) {
      target.set(source, offset);
      offset += source.byteLength;
    }
    return target;
  }

  constituents(): Array<ArrayBuffer> {
    return [...this.subBuffers];
  }

  selfSlice(begin: number, end = Infinity): void {
    if (end < begin) {
      throw new RangeError('end < begin');
    }
    const sliceMinions: Array<ArrayBuffer> = [];
    const minionCopy = [...this.subBuffers];
    let offset = 0;
    while (offset < end && minionCopy.length > 0) {
      const nextMinion = minionCopy.shift()!;

      // check if the begin is inside this minion
      if (offset + nextMinion.byteLength < begin) {
        offset += nextMinion.byteLength;
        continue;
      }

      // copy the relevant part of the minion
      const sliceBegin = Math.max(offset, begin);
      const sliceEnd = Math.min(offset + nextMinion.byteLength, end);
      const slice = nextMinion.slice(sliceBegin - offset, sliceEnd - offset);
      if (slice.byteLength > 0) {
        sliceMinions.push(slice);
      }
      offset += nextMinion.byteLength;
    }

    this.subBuffers = sliceMinions;
    this.dataViews = [];
    this.cachedByteLength = undefined;
  }

  copyFrom(buffer: SuperArrayBuffer, targetOffset: number): void {
    this.selfSlice(0, Math.max(targetOffset, 0));
    this.subBuffers = this.subBuffers.concat(buffer.constituents());
  }
}
