/* eslint-disable camelcase */
import { or, and, eq, run, lvar, add, sub, less_equal } from '.';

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

  it('solves a simple equation', () => {
    const x = lvar('X');

    const g = add(x, 3, 8); // x + 3 = 8
    expect(run(g, [x])).toMatchInlineSnapshot(`
      Array [
        Array [
          5,
        ],
      ]
    `);
  });

  it('solves a system of 2 simple equations', () => {
    const x = lvar('X');
    const y = lvar('Y');

    const g1 = add(x, 8, y); // y = x + 8
    const g2 = eq(x, 10); // x = 10
    const g = and(g1, g2);
    expect(run(g, [x, y])).toMatchInlineSnapshot(`
      Array [
        Array [
          10,
          18,
        ],
      ]
    `);
  });

  it('solves for ranges', () => {
    const x = lvar('X');
    const y = lvar('Y');

    const g = and(
      and(less_equal(x, 8.4), less_equal(3.2, x)),
      add(x, 100.1, y)
    );
    expect(run(g, [x, y])).toMatchInlineSnapshot(`
      Array [
        Array [
          Domain {
            "max": 8.4,
            "min": 3.200000000000003,
            "type": "domain",
          },
          Domain {
            "max": 108.5,
            "min": 103.3,
            "type": "domain",
          },
        ],
      ]
    `);
  });

  it('solves another', () => {
    const x = lvar('X');
    const y = lvar('Y');
    const z = lvar('Y');

    const g = or(
      and(add(x, 1, z), eq(x, 2)),
      or(
        and(sub(x, 1, z), eq(x, 2)),
        and(sub(x, y, z), and(eq(x, 2), eq(y, 3)))
      )
    );

    // (x + 1 = z and x = 2) or ((x - 1 = z and x = 2)  or ((x - y = z) and x = 2 and x = 3))

    expect(run(g, [x, y, z])).toMatchInlineSnapshot(`
      Array [
        Array [
          2,
          undefined,
          3,
        ],
        Array [
          2,
          undefined,
          1,
        ],
        Array [
          2,
          3,
          -1,
        ],
      ]
    `);

    // solutions: (x = 2, z = 3) or (x = 2, z = 1) or (x = 2, y = 3, z = -1)
  });
});
