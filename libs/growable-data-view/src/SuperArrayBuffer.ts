import { getDefined } from '@decipad/utils';

const MAX_ARRAY_BUFFER_LENGTH = 20_000_000;

export class SuperArrayBuffer implements ArrayBuffer {
  #minions: Array<ArrayBuffer>;

  constructor(initialMinions: Array<ArrayBuffer> = []) {
    this.#minions = initialMinions;
  }

  get byteLength(): number {
    return this.#minions.reduce(
      (carry, minion) => carry + minion.byteLength,
      0
    );
  }

  resize(newSize: number) {
    while (this.byteLength < newSize) {
      const missing = newSize - this.byteLength;
      this.#minions.push(
        new ArrayBuffer(Math.min(missing, MAX_ARRAY_BUFFER_LENGTH))
      );
    }
  }

  slice(begin: number, end = Infinity): ArrayBuffer {
    const sliceMinions: Array<ArrayBuffer> = [];
    const minionCopy = [...this.#minions];
    let offset = 0;
    while (offset < end && minionCopy.length > 0) {
      const nextMinion = getDefined(minionCopy.shift());

      const offsetWithThisNewMinion = offset + nextMinion.byteLength;
      if (offsetWithThisNewMinion < begin) {
        continue;
      }
      sliceMinions.push(
        nextMinion.slice(
          begin - offset,
          Number.isFinite(end) ? end - offset : undefined
        )
      );
      offset += nextMinion.byteLength;
    }

    return new SuperArrayBuffer(sliceMinions);
  }

  getBufferContaining(
    byteOffset: number
  ): [ArrayBuffer | undefined, number, number] {
    let offset = 0;
    let bufferIndex = -1;
    for (const buf of this.#minions) {
      bufferIndex += 1;
      if (buf.byteLength + offset <= byteOffset) {
        return [buf, offset, bufferIndex];
      }
      offset += buf.byteLength;
    }
    return [undefined, offset, bufferIndex];
  }

  getContiguous(byteOffset: number, byteLength: number): [ArrayBuffer, number] {
    const [_buffer, offset, bufferIndex] = this.getBufferContaining(byteOffset);
    const buffer = getDefined(_buffer);
    const relativeStartOffset = byteOffset - offset;
    const relativeEndOffset = relativeStartOffset + byteLength;
    if (relativeEndOffset <= buffer.byteLength) {
      // required part os contiguous
      return [buffer, relativeStartOffset];
    }
  }

  getDataView(byteOffset: number, byteLength: number): DataView {
    // ensure enough size (no-op if already big enough)
    this.resize(byteOffset + byteLength);

    // make sure the buffer is contiguous
    const [buffer, offset] = this.getContiguous(byteOffset, byteLength);
    return new DataView(buffer, offset);
  }

  get [Symbol.toStringTag](): string {
    return Object.prototype.toString.call(this.#minions[0]);
  }
}
