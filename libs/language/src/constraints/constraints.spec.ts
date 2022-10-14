import { or, and, eq, run, lvar } from '.';

describe('constraints', () => {
  it('handles logic formation and runs goals', () => {
    // creates two unique logic variables
    const x = lvar();
    const y = lvar();

    // creates a 'goal'
    const g1 = or(and(eq(x, 2), eq(y, 3)), and(eq(x, y), eq(y, 'dog')));

    // runs goal asking for the possible values of x and y
    expect(run(g1, x)).toMatchInlineSnapshot(`
      Array [
        Array [
          undefined,
        ],
        Array [
          undefined,
        ],
      ]
    `);
    expect(run(g1, y)).toMatchInlineSnapshot(`
      Array [
        Array [
          undefined,
        ],
        Array [
          undefined,
        ],
      ]
    `);
    expect(run(g1, [x, y])).toMatchInlineSnapshot(`
      Array [
        Array [
          undefined,
          undefined,
        ],
        Array [
          undefined,
          undefined,
        ],
      ]
    `);
  });
});
