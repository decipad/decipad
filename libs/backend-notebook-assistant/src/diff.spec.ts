import { diff } from './diff';

describe('diff', () => {
  it('simple object diff works', () => {
    expect(diff()({ a: 1, b: 2 }, { a: 3, c: 4 })).toMatchInlineSnapshot(`
      [
        {
          "op": "remove",
          "path": "/b",
        },
        {
          "op": "replace",
          "path": "/a",
          "value": 3,
        },
        {
          "op": "add",
          "path": "/c",
          "value": 4,
        },
      ]
    `);
  });
});
