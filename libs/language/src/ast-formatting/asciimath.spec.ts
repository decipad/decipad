import { assign, block, c, col, funcDef, l, prop, r, table } from '../utils';
import { astToAsciiMath } from './asciimath';

describe('can print the AST to asciimath', () => {
  it('works on func calls', () => {
    expect(astToAsciiMath(c('fname', r('x'), r('y')))).toMatchInlineSnapshot(
      `"x fname y"`
    );

    expect(astToAsciiMath(c('*', r('x'), r('y')))).toMatchInlineSnapshot(
      `"x * y"`
    );

    expect(astToAsciiMath(c('unary-', r('x'), r('y')))).toMatchInlineSnapshot(
      `"x unary- y"`
    );

    expect(
      astToAsciiMath(c('implicit*', r('x'), r('y')))
    ).toMatchInlineSnapshot(`"x implicit* y"`);
  });

  it('works on func defs', () => {
    expect(
      astToAsciiMath(funcDef('fname', ['x', 'y'], c('*', r('x'), r('y'))))
    ).toMatchInlineSnapshot(`"fname (x, y) = (x * y)"`);
  });
});
