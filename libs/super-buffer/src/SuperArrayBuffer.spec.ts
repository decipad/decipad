import { it, describe, expect } from 'vitest';
import { SuperArrayBuffer } from './SuperArrayBuffer';

describe('SuperArrayBuffer', () => {
  it('handles a byte', () => {
    const dv = new SuperArrayBuffer();
    dv.setUint8(0, 42);
    expect(dv.getUint8(0)).toBe(42);
  });

  it('handles two buffers with a byte each', () => {
    const dv = new SuperArrayBuffer(undefined, { pageSize: 1 });
    dv.setUint8(0, 42);
    dv.setUint8(1, 43);
    expect(dv.subBufferCount).toBe(2);
    expect(dv.getUint8(0)).toBe(42);
    expect(dv.getUint8(1)).toBe(43);
  });

  it('handles two buffers with a uint32 each', () => {
    const dv = new SuperArrayBuffer(undefined, { pageSize: 4 });
    dv.setUint32(0, 42);
    dv.setUint32(4, 43);
    expect(dv.subBufferCount).toBe(2);
    expect(dv.getUint32(0)).toBe(42);
    expect(dv.getUint32(4)).toBe(43);
  });

  it('a small page size', () => {
    const dv = new SuperArrayBuffer(undefined, { pageSize: 1 });
    dv.setUint32(0, 42);
    expect(dv.subBufferCount).toBe(1);
    expect(dv.getUint32(0)).toBe(42);
  });

  it('a small page size and 2 sets', () => {
    const dv = new SuperArrayBuffer(undefined, { pageSize: 1 });
    dv.setUint32(0, 42);
    dv.setUint32(4, 43);
    expect(dv.subBufferCount).toBe(2);
    expect(dv.getUint32(0)).toBe(42);
    expect(dv.getUint32(4)).toBe(43);
  });

  it('slices from one big buffer', () => {
    const dv = new SuperArrayBuffer(undefined, { pageSize: 1024 });
    dv.setUint32(0, 42);
    const dv2 = dv.slice(0, 4);
    expect(dv2.byteLength).toBe(4);
    expect(dv2.getUint32(0)).toBe(42);
  });

  it('slices from many buffers', () => {
    const dv = new SuperArrayBuffer(undefined, { pageSize: 1 });
    dv.setUint32(0, 42);
    const dv2 = dv.slice(0, 4);
    expect(dv2.byteLength).toBe(4);
    expect(dv2.getUint32(0)).toBe(42);
  });

  it('can text encode and decode', () => {
    const enc = new TextEncoder();
    const value = 'Hello, world! and some emoji 🎉';
    const buffer = new SuperArrayBuffer(undefined, { pageSize: 2 });
    {
      // encode
      let offset = 0;
      const encoded = enc.encode(value);
      buffer.setUint32(offset, encoded.length);
      offset += 4;
      for (const byte of encoded) {
        buffer.setUint8(offset, byte);
        offset += 1;
      }
    }

    {
      // decode
      let offset = 0;
      const length = buffer.getUint32(offset);
      offset += 4;
      const decoder = new TextDecoder();
      const justWhatWeNeed = buffer.slice(offset, offset + length);
      const result = decoder.decode(justWhatWeNeed.toUint8Array());
      expect(result).toBe(value);
    }
  });

  it('can be copied', () => {
    const source = new SuperArrayBuffer();
    source.setUint32(0, 42);
    const target = new SuperArrayBuffer();
    target.setUint32(0, 43);

    source.copyFrom(target.seal(4), 4);

    expect(source.getUint32(0)).toBe(42);
    expect(source.getUint32(4)).toBe(43);
  });
});
