// eslint-disable-next-line import/no-extraneous-dependencies
import { describe, bench } from 'vitest';
import { SuperArrayBuffer } from './SuperArrayBuffer';

describe('GrowableDataView', () => {
  const iterationCount = 100_000;
  const testSet = (dv: DataView) => {
    for (let i = 0; i < iterationCount; i++) {
      dv.setUint32(i * 4, i);
    }
  };
  const testGet = (dv: DataView) => {
    for (let i = 0; i < iterationCount; i++) {
      dv.getUint32(i * 4);
    }
  };

  bench('set native DataView', () => {
    const dv = new DataView(new ArrayBuffer(iterationCount * 4));
    testSet(dv);
  });

  bench('set SuperArrayBuffer', () => {
    const dv = new SuperArrayBuffer([new ArrayBuffer(iterationCount * 4)]);
    testSet(dv);
  });

  bench('get native DataView', () => {
    const dv = new DataView(new ArrayBuffer(iterationCount * 4));
    testGet(dv);
  });

  bench('get SuperArrayBuffer', () => {
    const dv = new SuperArrayBuffer([new ArrayBuffer(iterationCount * 4)]);
    testGet(dv);
  });
});
