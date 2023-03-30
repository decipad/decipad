import { AST, parseExpressionOrThrow, runAST } from '..';
import { n, c, l, block, assign, col, r, tableDef } from '../utils';

import { usesRecursion } from './evaluate';

describe('usesRecursion', () => {
  it('can find a previous symbol', () => {
    expect(usesRecursion(c('previous', l(1)), '')).toEqual(true);
    expect(usesRecursion(c('Previous', l(1)), '')).toEqual(false);

    expect(usesRecursion(c('+', l(1), c('previous', l(1))), '')).toEqual(true);
    expect(usesRecursion(c('+', l(1), l(1)), '')).toEqual(false);
  });

  it('can find self-reference', () => {
    expect(
      usesRecursion(parseExpressionOrThrow('Column1#-1'), 'Column1')
    ).toEqual(true);

    expect(
      usesRecursion(parseExpressionOrThrow('Column11#-1'), 'Column1')
    ).toEqual(false);
    expect(
      usesRecursion(parseExpressionOrThrow('1 + Column1#-1'), 'Column1')
    ).toEqual(true);
  });
});

describe('evaluateTableColumn', () => {
  const testEvaluate = async (exp: AST.Expression) => {
    const testBlock = block(
      assign('numbers', col(1, 2, 3, 4)),
      tableDef('Table', {
        numbers: col(1, 2, 3, 4),
        theTestColumn: exp,
      }),
      n('property-access', r('Table'), 'theTestColumn')
    );

    return (await runAST(testBlock)).value as unknown[];
  };

  it(`can evaluate a column that uses relative offsets`, async () => {
    expect(await testEvaluate(parseExpressionOrThrow('numbers#-1')))
      .toMatchInlineSnapshot(`
      Array [
        DeciNumber(0),
        DeciNumber(1),
        DeciNumber(2),
        DeciNumber(3),
      ]
    `);

    expect(await testEvaluate(parseExpressionOrThrow('numbers#-2')))
      .toMatchInlineSnapshot(`
      Array [
        DeciNumber(0),
        DeciNumber(0),
        DeciNumber(1),
        DeciNumber(2),
      ]
    `);
  });

  it('can emulate a quadratic function', async () => {
    expect(await testEvaluate(c('*', l(2), c('previous', l(1)))))
      .toMatchInlineSnapshot(`
      Array [
        DeciNumber(2),
        DeciNumber(4),
        DeciNumber(8),
        DeciNumber(16),
      ]
    `);
  });

  it('can be used in a column with inherent size', async () => {
    expect(await testEvaluate(c('*', n('ref', 'numbers'), c('previous', l(1)))))
      .toMatchInlineSnapshot(`
      Array [
        DeciNumber(1),
        DeciNumber(2),
        DeciNumber(6),
        DeciNumber(24),
      ]
    `);
  });

  it('evaluates formulae', async () => {
    const form = await testEvaluate(l(1));

    expect(form.join(', ')).toMatchInlineSnapshot(`"1, 1, 1, 1"`);
  });

  it('lets us access the current row', async () => {
    const form = await testEvaluate(c('+', r('OtherColumn'), l(100)));

    expect(form.join(', ')).toMatchInlineSnapshot(`"101, 101, 101, 101"`);
  });

  it('lets us access the previous item of this column', async () => {
    const form = await testEvaluate(c('+', l(1), c('previous', l(1))));

    expect(form.join(', ')).toMatchInlineSnapshot(`"2, 3, 4, 5"`);
  });

  it('ensures columns are consistently sized', async () => {
    await expect(
      runAST(
        block(
          tableDef('Table', {
            oneThing: l(1),
            twoThings: col(1, 2),
          })
        )
      )
    ).rejects.toThrow();
  });
});
