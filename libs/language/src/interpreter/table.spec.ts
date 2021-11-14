import { AST } from '..';
import { inferProgram } from '../infer';
import { n, c, l, block, assign, col } from '../utils';
import { evaluate } from './evaluate';

import { Realm } from './Realm';
import { usesRecursion, evaluateTableColumn } from './table';

it('can find a previous symbol', () => {
  expect(usesRecursion(c('previous', l(1)))).toEqual(true);
  expect(usesRecursion(c('Previous', l(1)))).toEqual(false);

  expect(usesRecursion(c('+', l(1), c('previous', l(1))))).toEqual(true);
  expect(usesRecursion(c('+', l(1), l(1)))).toEqual(false);
});

describe('evaluateTableColumn', () => {
  const testEvaluate = async (exp: AST.Expression, rowCount: number) => {
    const testBlock = block(assign('numbers', col(1, 2, 3, 4)), exp);
    const realm = new Realm(await inferProgram([testBlock]));

    // Evaluate first line, to inject "numbers"
    await evaluate(realm, testBlock.args[0]);
    const result = await evaluateTableColumn(
      realm,
      testBlock.args[1] as AST.Expression,
      rowCount
    );

    // Should be cleaned
    expect(realm.previousValue).toEqual(null);

    return result;
  };

  it('can emulate a quadratic function', async () => {
    expect((await testEvaluate(c('*', l(2), c('previous', l(1))), 4)).getData())
      .toMatchInlineSnapshot(`
      Array [
        Object {
          "d": 1,
          "n": 2,
          "s": 1,
        },
        Object {
          "d": 1,
          "n": 4,
          "s": 1,
        },
        Object {
          "d": 1,
          "n": 8,
          "s": 1,
        },
        Object {
          "d": 1,
          "n": 16,
          "s": 1,
        },
      ]
    `);
  });

  it('can be used in a column with inherent size', async () => {
    expect(
      (
        await testEvaluate(c('*', n('ref', 'numbers'), c('previous', l(1))), 4)
      ).getData()
    ).toMatchInlineSnapshot(`
      Array [
        Object {
          "d": 1,
          "n": 1,
          "s": 1,
        },
        Object {
          "d": 1,
          "n": 2,
          "s": 1,
        },
        Object {
          "d": 1,
          "n": 6,
          "s": 1,
        },
        Object {
          "d": 1,
          "n": 24,
          "s": 1,
        },
      ]
    `);
  });
});
