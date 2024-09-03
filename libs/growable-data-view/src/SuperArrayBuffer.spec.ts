import { describe } from 'vitest';
import { GrowableDataView } from './GrowableDataView';
import { SuperArrayBuffer } from './SuperArrayBuffer';

describe('GrowableDataView', () => {
  it('handles a byte', () => {
    const dv = new GrowableDataView();
    dv.setUint8(0, 42);
    expect(dv.getUint8(0)).toBe(42);
  });

  it('handles two buffers with a byte each', () => {
    const buf = new SuperArrayBuffer(undefined, { pageSize: 1 });
    const dv = new GrowableDataView(buf);
    dv.setUint8(0, 42);
    dv.setUint8(1, 43);
    expect(buf.subBufferCount).toBe(2);
    expect(dv.getUint8(0)).toBe(42);
    expect(dv.getUint8(1)).toBe(43);
  });

  it('handles two buffers with a uint32 each', () => {
    const buf = new SuperArrayBuffer(undefined, { pageSize: 4 });
    const dv = new GrowableDataView(buf);
    dv.setUint32(0, 42);
    dv.setUint32(4, 43);
    expect(buf.subBufferCount).toBe(2);
    expect(dv.getUint32(0)).toBe(42);
    expect(dv.getUint32(4)).toBe(43);
  });

  it('a small page size', () => {
    const buf = new SuperArrayBuffer(undefined, { pageSize: 1 });
    const dv = new GrowableDataView(buf);
    dv.setUint32(0, 42);
    expect(buf.subBufferCount).toBe(5);
    expect(dv.getUint32(0)).toBe(42);
  });

  it('a small page size and 2 sets', () => {
    const buf = new SuperArrayBuffer(undefined, { pageSize: 1 });
    const dv = new GrowableDataView(buf);
    dv.setUint32(0, 42);
    dv.setUint32(4, 43);
    expect(buf.subBufferCount).toBe(10);
    expect(dv.getUint32(0)).toBe(42);
    expect(dv.getUint32(4)).toBe(43);
  });

  it('slices from one big buffer', () => {
    const buf = new SuperArrayBuffer(undefined, { pageSize: 1024 });
    const dv = new GrowableDataView(buf);
    dv.setUint32(0, 42);
    const slicedBuffer = buf.slice(0, 4);
    expect(slicedBuffer.byteLength).toBe(4);
    const dv2 = new GrowableDataView(slicedBuffer);
    expect(dv2.getUint32(0)).toBe(42);
  });

  it('slices from many buffers', () => {
    const buf = new SuperArrayBuffer(undefined, { pageSize: 1 });
    const dv = new GrowableDataView(buf);
    dv.setUint32(0, 42);
    const slicedBuffer = buf.slice(0, 4);
    expect(slicedBuffer.byteLength).toBe(4);
    const dv2 = new GrowableDataView(slicedBuffer);
    expect(dv2.getUint32(0)).toBe(42);
  });
});
