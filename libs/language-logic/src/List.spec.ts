import { makeList } from './List';

describe('List', () => {
  it('should be able to append', () => {
    const l1 = makeList(1, makeList(2, makeList(3)));
    const l2 = makeList(4, makeList(5, makeList(6)));
    const l3 = l1.append(l2);
    expect(l3.toString()).toMatchInlineSnapshot(`
      "[
          1,
          2,
          3,
          4,
          5,
          6
      ]"
    `);
  });

  it('should be able to extend', () => {
    const l1 = makeList(1, makeList(2, makeList(3)));
    const l2 = l1.extend(4);
    expect(l2.toString()).toMatchInlineSnapshot(`
      "[
          4,
          1,
          2,
          3
      ]"
    `);
  });

  it('should be able to map', () => {
    const l1 = makeList(1, makeList(2, makeList(3)));
    const l2 = l1.map((x) => x * 2);
    expect(l2.toString()).toMatchInlineSnapshot(`
      "[
          2,
          4,
          6
      ]"
    `);
  });

  it('should be able to foldr', () => {
    const l1 = makeList(1, makeList(2, makeList(3)));
    const l2 = l1.foldr((x, y) => x + y, 0);
    expect(l2).toEqual(6);
  });

  it('should be able to interleave', () => {
    const l1 = makeList(1, makeList(2, makeList(3)));
    const l2 = makeList(4, makeList(5, makeList(6)));
    const l3 = l1.interleave(l2);
    expect(l3.toString()).toMatchInlineSnapshot(`
      "[
          1,
          4,
          2,
          5,
          3,
          6
      ]"
    `);
  });

  it('should be able to forEach', () => {
    const l1 = makeList(1, makeList(2, makeList(3)));
    const l2: number[] = [];
    l1.forEach((x) => l2.push(x));
    expect(l2).toEqual([1, 2, 3]);
  });

  it('should be able to walk', () => {
    const l1 = makeList(1, makeList(2, makeList(3)));
    const l2 = l1.walk((x) => (x === 2 ? 4 : undefined));
    expect(l2).toEqual(4);
  });

  it('should be able to flatten', () => {
    const l1 = makeList(1, makeList(2, makeList(3)));
    const l2 = makeList(4, makeList(5, makeList(6)));
    const l3 = makeList(l1, makeList(l2));
    const l4 = l3.flatten();
    expect(l4.toString()).toMatchInlineSnapshot(`
      "[
          [
              1,
              2,
              3
          ],
          [
              4,
              5,
              6
          ]
      ]"
    `);

    const l5 = l1.flatten();
    expect(l5.toString()).toMatchInlineSnapshot(`
      "[
          1,
          2,
          3
      ]"
    `);
  });
});
