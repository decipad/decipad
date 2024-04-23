// eslint-disable-next-line no-restricted-imports
import type { Result } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { Value, buildType } from '@decipad/language-types';
import { callBuiltin } from './callBuiltin';
import { makeContext } from './utils/testUtils';
import { all, slice } from '@decipad/generator-utils';
import DeciNumber, { N } from '@decipad/number';
import { getInstanceof } from '@decipad/utils';

describe('callBuiltin performance', () => {
  const nilCtx = makeContext();

  const numberGen =
    (to = 1000) =>
    (innerFrom = 0, innerTo = Infinity) =>
      slice(
        (async function* numberGenGen() {
          for (let i = 0; i < to; i++) {
            yield N(i);
          }
        })(),
        innerFrom,
        innerTo
      );

  // eslint-disable-next-line jest/expect-expect
  test('add a number unitless column to a number', async () => {
    const count = 100_000;
    const pageSize = 20;

    const args = [
      Value.LeanColumn.fromGeneratorAndType(numberGen(count), {
        kind: 'number',
      }),
      Value.Scalar.fromValue(N(10)),
    ];
    const argsTypes = [
      buildType.column(buildType.number()),
      buildType.number(),
    ];
    const returnType = buildType.column(buildType.number());

    // test speed ot calling the builtin
    let start = Date.now();
    const resultValue = await (
      await callBuiltin(nilCtx, '+', args, argsTypes, returnType, [])
    ).getData();
    let end = Date.now();
    const elapsed1 = end - start;
    const perf1 = Math.round((count / elapsed1) * 1000);
    console.log('Call performance:', perf1, 'cells per second');
    expect(perf1).toBeGreaterThanOrEqual(100_000);

    // test speed of partial materialization
    console.log('Materializing...');
    expect(typeof resultValue).toBe('function');
    const from = Math.round(count / 2);
    const to = from + pageSize;
    start = Date.now();
    const materializedResult = await all(
      (resultValue as Result.ResultGenerator)(from, to)
    );
    end = Date.now();
    const elapsed2 = end - start;
    const perf2 = Math.round((count / elapsed2) * 1000);
    console.log('Materialize performance:', perf2, 'cells per second');
    expect(materializedResult).toBeInstanceOf(Array);
    expect(materializedResult).toHaveLength(pageSize);
    const materializedResultArray = getInstanceof(materializedResult, Array);
    materializedResultArray.forEach((value, index) => {
      const numberValue = getInstanceof(value, DeciNumber);
      expect(numberValue.compare(N(index + from + 10))).toBe(0);
    });

    expect(perf2).toBeGreaterThanOrEqual(100_000);
  });
});
