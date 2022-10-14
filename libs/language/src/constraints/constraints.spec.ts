import { or, and, eq, run, lvar } from '.';

describe('constraints', () => {
  it('can equal a var to a number', () => {
    const x = lvar('X');
    const g = eq(x, 3);
    expect(run(g, x)).toMatchInlineSnapshot(`
      Array [
        Array [
          3,
        ],
      ]
    `);
  });
  // eslint-disable-next-line jest/no-disabled-tests
  it('handles logic formation and runs goals', () => {
    // creates two unique logic variables
    const x = lvar('X');
    const y = lvar('Y');

    // creates a 'goal'
    const g1 = or(and(eq(x, 2), eq(y, 3)), and(eq(x, y), eq(y, 'dog')));

    // runs goal asking for the possible values of x and y
    expect(run(g1, x)).toMatchInlineSnapshot(`
      Array [
        Array [
          2,
        ],
        Array [
          "dog",
        ],
      ]
    `);
    expect(run(g1, y)).toMatchInlineSnapshot(`
      Array [
        Array [
          3,
        ],
        Array [
          "dog",
        ],
      ]
    `);
    expect(run(g1, [x, y])).toMatchInlineSnapshot(`
      Array [
        Array [
          2,
          3,
        ],
        Array [
          "dog",
          "dog",
        ],
      ]
    `);
  });
});
