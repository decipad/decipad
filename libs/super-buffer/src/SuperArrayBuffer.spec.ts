import { describe } from 'vitest';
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
    expect(dv.subBufferCount).toBe(5);
    expect(dv.getUint32(0)).toBe(42);
  });

  it('a small page size and 2 sets', () => {
    const dv = new SuperArrayBuffer(undefined, { pageSize: 1 });
    dv.setUint32(0, 42);
    dv.setUint32(4, 43);
    expect(dv.subBufferCount).toBe(10);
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
});
