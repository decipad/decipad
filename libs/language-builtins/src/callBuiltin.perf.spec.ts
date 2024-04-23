// eslint-disable-next-line no-restricted-imports
import type { Result, Type } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { Value, buildType } from '@decipad/language-types';
import { callBuiltin } from './callBuiltin';
import { makeContext } from './utils/testUtils';
import { all, slice } from '@decipad/generator-utils';
import DeciNumber, { N } from '@decipad/number';
import { getInstanceof, timeout } from '@decipad/utils';

interface TestSpec {
  name: string;
  cellCount: number;
  pageSize: number;
  args: Value.Value[];
  argTypes: Type[];
  builtInName: string;
}

interface TestResult {
  name: string;
  perfCall: number;
  perfMaterialize: number;
  returnType: Type;
  materializedResult: Result.OneResult[];
  resultRange: [number, number];
}

describe('callBuiltin performance', () => {
  const runTest = async ({
    name,
    cellCount,
    pageSize,
    args,
    argTypes,
    builtInName,
  }: TestSpec): Promise<TestResult> => {
    console.log('Running test:', name);
    const returnType = buildType.column(buildType.number());

    // test speed ot calling the builtin
    let start = Date.now();
    const resultValue = await (
      await callBuiltin(
        makeContext(),
        builtInName,
        args,
        argTypes,
        returnType,
        []
      )
    ).getData();
    let end = Date.now();
    const elapsed1 = end - start;
    const perf1 = Math.round((cellCount / elapsed1) * 1000);

    // test speed of partial materialization
    expect(typeof resultValue).toBe('function');
    const from = Math.round(cellCount / 2);
    const to = from + pageSize;
    start = Date.now();
    const materializedResult = await all(
      (resultValue as Result.ResultGenerator)(from, to)
    );
    end = Date.now();
    const elapsed2 = end - start;
    const perf2 = Math.round((cellCount / elapsed2) * 1000);
    expect(materializedResult).toBeInstanceOf(Array);
    expect(materializedResult).toHaveLength(pageSize);

    console.log('Finished test', name);

    return {
      name,
      perfCall: perf1,
      perfMaterialize: perf2,
      returnType,
      materializedResult,
      resultRange: [from, to],
    };
  };

  // TODO: we are also including in the tests the time it takes to generate the numbers, which slows down the results.
  const numberGen =
    (to: number) =>
    (innerFrom = 0, innerTo = Infinity) =>
      slice(
        (async function* numberGenGen() {
          for (let i = 0; i < to; i++) {
            yield N(i, 3); // divide by 3 to make this harder
          }
        })(),
        innerFrom,
        innerTo
      );

  beforeEach(async () => timeout(1000));

  describe('addition', () => {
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

      const { materializedResult, perfCall, perfMaterialize, resultRange } =
        await runTest({
          name: 'add a number unitless column to a number',
          cellCount: count,
          pageSize,
          args,
          argTypes: argsTypes,
          builtInName: '+',
        });
      expect(resultRange[0]).toBeGreaterThan(0);
      expect(resultRange[1] - resultRange[0]).toBe(pageSize);

      console.log('+ Call performance:', perfCall, 'cells per second');
      console.log(
        '+ Materialize performance:',
        perfMaterialize,
        'cells per second'
      );
      expect(perfCall).toBeGreaterThan(100_000);
      expect(materializedResult).toHaveLength(pageSize);
      materializedResult.forEach((value, index) => {
        const numberValue = getInstanceof(value, DeciNumber);
        expect(
          numberValue.compare(N(index + resultRange[0], 3).add(N(10)))
        ).toBe(0);
      });

      expect(perfMaterialize).toBeGreaterThanOrEqual(50_000);
    });

    test('add a unitless number to a number column', async () => {
      const count = 100_000;
      const pageSize = 20;

      const args = [
        Value.Scalar.fromValue(N(10)),
        Value.LeanColumn.fromGeneratorAndType(numberGen(count), {
          kind: 'number',
        }),
      ];
      const argsTypes = [
        buildType.number(),
        buildType.column(buildType.number()),
      ];

      const { materializedResult, perfCall, perfMaterialize, resultRange } =
        await runTest({
          name: 'add a unitless number to a number column',
          cellCount: count,
          pageSize,
          args,
          argTypes: argsTypes,
          builtInName: '+',
        });
      expect(resultRange[0]).toBeGreaterThan(0);
      expect(resultRange[1] - resultRange[0]).toBe(pageSize);

      console.log('+ Call performance:', perfCall, 'cells per second');
      console.log(
        '+ Materialize performance:',
        perfMaterialize,
        'cells per second'
      );
      expect(perfCall).toBeGreaterThan(100_000);
      expect(materializedResult).toHaveLength(pageSize);
      materializedResult.forEach((value, index) => {
        const numberValue = getInstanceof(value, DeciNumber);
        expect(
          numberValue.compare(N(index + resultRange[0], 3).add(N(10)))
        ).toBe(0);
      });

      expect(perfMaterialize).toBeGreaterThanOrEqual(50_000);
    });
  });

  describe('subtraction', () => {
    test('subtract a number unitless column to a number', async () => {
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

      const { materializedResult, perfCall, perfMaterialize, resultRange } =
        await runTest({
          name: 'subtract a number unitless column to a number',
          cellCount: count,
          pageSize,
          args,
          argTypes: argsTypes,
          builtInName: '-',
        });
      expect(resultRange[0]).toBeGreaterThan(0);
      expect(resultRange[1] - resultRange[0]).toBe(pageSize);

      console.log('- Call performance:', perfCall, 'cells per second');
      console.log(
        '- Materialize performance:',
        perfMaterialize,
        'cells per second'
      );
      expect(perfCall).toBeGreaterThan(100_000);
      expect(materializedResult).toHaveLength(pageSize);
      materializedResult.forEach((value, index) => {
        const numberValue = getInstanceof(value, DeciNumber);
        expect(
          numberValue.compare(N(index + resultRange[0], 3).sub(N(10)))
        ).toBe(0);
      });

      expect(perfMaterialize).toBeGreaterThanOrEqual(50_000);
    });

    test('subtract a unitless number to a number column', async () => {
      const count = 100_000;
      const pageSize = 20;

      const args = [
        Value.Scalar.fromValue(N(10)),
        Value.LeanColumn.fromGeneratorAndType(numberGen(count), {
          kind: 'number',
        }),
      ];
      const argsTypes = [
        buildType.number(),
        buildType.column(buildType.number()),
      ];

      const { materializedResult, perfCall, perfMaterialize, resultRange } =
        await runTest({
          name: 'subtract a unitless number to a number column',
          cellCount: count,
          pageSize,
          args,
          argTypes: argsTypes,
          builtInName: '-',
        });
      expect(resultRange[0]).toBeGreaterThan(0);
      expect(resultRange[1] - resultRange[0]).toBe(pageSize);

      console.log('- Call performance:', perfCall, 'cells per second');
      console.log(
        '- Materialize performance:',
        perfMaterialize,
        'cells per second'
      );
      expect(perfCall).toBeGreaterThan(100_000);
      expect(materializedResult).toHaveLength(pageSize);
      materializedResult.forEach((value, index) => {
        const numberValue = getInstanceof(value, DeciNumber);
        expect(
          numberValue.compare(N(10).sub(N(index + resultRange[0], 3)))
        ).toBe(0);
      });

      expect(perfMaterialize).toBeGreaterThanOrEqual(50_000);
    });
  });
});
