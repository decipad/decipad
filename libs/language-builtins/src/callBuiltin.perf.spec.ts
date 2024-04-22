// eslint-disable-next-line no-restricted-imports
import {
  Value,
  buildType,
  materializeOneResult,
} from '@decipad/language-types';
import { callBuiltin } from './callBuiltin';
import { makeContext } from './utils/testUtils';
import { slice } from '@decipad/generator-utils';
import { N } from '@decipad/number';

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

    const start = Date.now();
    const resultValue = (
      await callBuiltin(nilCtx, '+', args, argsTypes, returnType, [])
    ).getData();
    const end = Date.now();
    const elapsed1 = end - start;
    console.log(
      'Call performance:',
      Math.round((count / elapsed1) * 1000),
      'cells per second'
    );
    console.log('Materializing...');
    await materializeOneResult(resultValue);
    const elapsed2 = end - start;
    console.log(
      'Materialize performance:',
      Math.round((count / elapsed2) * 1000),
      'cells per second'
    );
  });
});
