// eslint-disable-next-line no-restricted-imports
import {
  Value,
  buildType,
  materializeOneResult,
} from '@decipad/language-types';
import { callBuiltin } from './callBuiltin';
import { makeContext } from './utils/testUtils';
import { slice } from '@decipad/generator-utils';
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
    const count = 10_000;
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

    let start = Date.now();
    const resultValue = await (
      await callBuiltin(nilCtx, '+', args, argsTypes, returnType, [])
    ).getData();
    console.log('resultValue', resultValue);
    let end = Date.now();
    const elapsed1 = end - start;
    console.log(
      'Call performance:',
      Math.round((count / elapsed1) * 1000),
      'cells per second'
    );
    console.log('Materializing...');
    expect(typeof resultValue).toBe('function');
    start = Date.now();
    const materializedResult = await materializeOneResult(resultValue);
    end = Date.now();
    const elapsed2 = end - start;
    console.log(
      'Materialize performance:',
      Math.round((count / elapsed2) * 1000),
      'cells per second'
    );
    expect(materializedResult).toBeInstanceOf(Array);
    expect(materializedResult).toHaveLength(count);
    const materializedResultArray = getInstanceof(materializedResult, Array);
    materializedResultArray.forEach((value, index) => {
      const numberValue = getInstanceof(value, DeciNumber);
      expect(numberValue.compare(N(index + 10))).toBe(0);
    });
  });
});
