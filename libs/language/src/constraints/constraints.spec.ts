/* eslint-disable camelcase */
import { or, and, eq, run, lvar, add, sub, lessEqual } from '.';
import { F } from '../utils';

describe('constraints', () => {
  it('can equal a var to a number', () => {
    const x = lvar('X');
    const g = eq(x, F(3));
    expect(run(g, x)).toMatchInlineSnapshot(`
      Array [
        Array [
          Fraction(3),
        ],
      ]
    `);
  });

  it('solves a simple equation', () => {
    const x = lvar('X');

    const g = add(x, F(3), F(8)); // x + 3 = 8
    expect(run(g, [x])).toMatchInlineSnapshot(`
      Array [
        Array [
          Domain {
            "max": Fraction(5),
            "min": Fraction(5),
            "type": "domain",
          },
        ],
      ]
    `);
  });

  it('solves a system of 2 simple equations', () => {
    const x = lvar('X');
    const y = lvar('Y');

    const g1 = add(x, F(8), y); // y = x + 8
    const g2 = eq(x, F(10)); // x = 10
    const g = and(g1, g2);
    expect(run(g, [x, y])).toMatchInlineSnapshot(`Array []`);
  });

  it('solves for ranges', () => {
    const x = lvar('X');
    const y = lvar('Y');

    const g = and(
      and(lessEqual(x, F(84, 10)), lessEqual(F(32, 10), x)),
      add(x, F(1001, 10), y)
    );
    expect(run(g, [x, y])).toMatchInlineSnapshot(`
      Array [
        Array [
          Domain {
            "max": Fraction(8.4),
            "min": Fraction(3.2),
            "type": "domain",
          },
          Domain {
            "max": Fraction(108.5),
            "min": Fraction(103.3),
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
      and(add(x, F(1), z), eq(x, F(2))),
      or(
        and(sub(x, F(1), z), eq(x, F(2))),
        and(sub(x, y, z), and(eq(x, F(2)), eq(y, F(3))))
      )
    );

    // (x + 1 = z and x = 2) or ((x - 1 = z and x = 2)  or ((x - y = z) and x = 2 and x = 3))

    expect(run(g, [x, y, z])).toMatchInlineSnapshot(`Array []`);

    // solutions: (x = 2, z = 3) or (x = 2, z = 1) or (x = 2, y = 3, z = -1)
  });
});
