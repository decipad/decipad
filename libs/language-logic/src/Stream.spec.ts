import { makeStream } from './Stream';

describe('Stream', () => {
  it('should be able to append', () => {
    const s1 = makeStream(1, () => makeStream(2, () => makeStream(3)));
    const s2 = makeStream(4, () => makeStream(5, () => makeStream(6)));
    const s3 = s1.append(s2);
    expect(s3.toString()).toEqual('1,2,3,4,5,6');
  });

  it('should be able to extend', () => {
    const s1 = makeStream(1, () => makeStream(2, () => makeStream(3)));
    const s2 = s1.extend(4);
    expect(s2.toString()).toEqual('4,1,2,3');
  });

  it('should be able to map', () => {
    const s1 = makeStream(1, () => makeStream(2, () => makeStream(3)));
    const s2 = s1.map((x) => x * 2);
    expect(s2.toString()).toEqual('2,4,6');
  });

  it('should be able to foldr', () => {
    const s1 = makeStream(1, () => makeStream(2, () => makeStream(3)));
    const s2 = s1.foldr((x, y) => x + y, 0);
    expect(s2).toEqual(6);
  });

  it('should be able to interleave', () => {
    const s1 = makeStream(1, () => makeStream(2, () => makeStream(3)));
    const s2 = makeStream(4, () => makeStream(5, () => makeStream(6)));
    const s3 = s1.interleave(s2);
    expect(s3.toString()).toEqual('1,4,2,5,3,6');
  });

  it('should be able to forEach', () => {
    const s1 = makeStream(1, () => makeStream(2, () => makeStream(3)));
    const s2: number[] = [];
    s1.forEach((x) => s2.push(x));
    expect(s2).toEqual([1, 2, 3]);
  });

  it('should be able to flatten', () => {
    const s1 = makeStream(1, () => makeStream(2, () => makeStream(3)));
    const s2 = makeStream(4, () => makeStream(5, () => makeStream(6)));
    const s3 = makeStream(s1, () => makeStream(s2));
    const s4 = s3.flatten();
    expect(s4.toString()).toEqual('1,2,3,4,5,6');

    const s5 = s1.flatten();
    expect(s5.toString()).toEqual('1,2,3');
  });

  it('should be able to flatMap', () => {
    const s1 = makeStream(1, () => makeStream(2, () => makeStream(3)));
    const s2 = s1.flatMap((x) => makeStream(x * 2));
    expect(s2.toString()).toEqual('2,4,6');
  });
});
