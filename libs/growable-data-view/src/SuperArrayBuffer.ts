import { getDefined } from '@decipad/utils';

const MAX_ARRAY_BUFFER_LENGTH = 20_000_000;

export class SuperArrayBuffer implements ArrayBuffer {
  #subBuffers: Array<ArrayBuffer>;

  constructor(initialMinions: Array<ArrayBuffer> = []) {
    this.#subBuffers = initialMinions;
  }

  get byteLength(): number {
    return this.#subBuffers.reduce(
      (carry, minion) => carry + minion.byteLength,
      0
    );
  }

  resize(newSize: number) {
    while (this.byteLength < newSize) {
      const missing = newSize - this.byteLength;
      this.#subBuffers.push(
        new ArrayBuffer(Math.min(missing, MAX_ARRAY_BUFFER_LENGTH))
      );
    }
  }

  slice(begin: number, end = Infinity): ArrayBuffer {
    const sliceMinions: Array<ArrayBuffer> = [];
    const minionCopy = [...this.#subBuffers];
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
    for (const buf of this.#subBuffers) {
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

    // the bytes we're looking for reside in more than one buffer,
    // which means that we need to yank the relevant bytes from the
    // the relevant buffers, put them on a new buffer and insert that
    // buffer into the sub-buffer collection
    const replacingBuffer = buffer.slice(0, relativeStartOffset - 1);
    this.#subBuffers[bufferIndex] = replacingBuffer;

    const newIntermediaryBuffer = new Uint8Array(byteLength);
    let writeIndex = -1;

    // yank remaining bytes from current sub-buffer
    // and stick then on the new contiguous buffer
    {
      const sourceFirstBuffer = new Uint8Array(buffer);
      let readIndex = relativeStartOffset;
      while (readIndex <= relativeEndOffset) {
        writeIndex += 1;
        newIntermediaryBuffer[writeIndex] = sourceFirstBuffer[readIndex];
        readIndex += 1;
      }
    }

    // if we still have pending bytes from the next sub-buffers,
    // we need to yank these and insert them on the new contiguous buffer
    const currentBufferIndex = bufferIndex + 1;
    while (writeIndex < byteLength) {
      const currentBuffer = getDefined(this.#subBuffers[currentBufferIndex]);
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
      this.#subBuffers[currentBufferIndex] = currentBuffer.slice(copyByteCount);
    }

    this.#subBuffers[bufferIndex + 1] = replacingBuffer;

    return [replacingBuffer, 0];
  }

  getDataView(byteOffset: number, byteLength: number): DataView {
    // ensure enough size (no-op if already big enough)
    this.resize(byteOffset + byteLength);

    // make sure the buffer is contiguous
    const [buffer, offset] = this.getContiguous(byteOffset, byteLength);
    return new DataView(buffer, offset);
  }

  get [Symbol.toStringTag](): string {
    return Object.prototype.toString.call(this.#subBuffers[0]);
  }
}
