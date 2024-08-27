import { toEqual } from 'vitest';
import { expect, describe, it } from 'vitest';
import type { DeciNumberBase } from '@decipad/number';
import { N, setupDeciNumberSnapshotSerializer } from '@decipad/number';
import { createLazyOperationBase } from './LazyOperation';
import { uniqDimensions } from './uniqDimensions';
import { materializeOneResult } from '../utils/materializeOneResult';
import { NumberValue, fromJS, getColumnLike } from '../Value';
import { getInstanceof } from '@decipad/utils';
import { hcArg } from './testUtils';
import type { HypercubeArg } from './types';
import type { Value } from '@decipad/language-interfaces';

setupDeciNumberSnapshotSerializer();

type WithLazyOperationArgs = {
  args: HypercubeArg[];
};

const emptyMeta = () => ({
  labels: undefined,
});

const getArgs = async (
  val: Value.Value | Promise<Value.Value>
): Promise<HypercubeArg[]> => {
  return ((await val) as unknown as WithLazyOperationArgs).args;
};

describe('nesting', () => {
  const op =
    (simpleCallback: (...args: DeciNumberBase[]) => DeciNumberBase) =>
    async (args: Value.Value[]) =>
      fromJS(
        simpleCallback(
          ...(await Promise.all(
            args.map(async (a) => getInstanceof(a, NumberValue).getData())
          ))
        )
      );

  const multiDimX = createLazyOperationBase(
    op((a) => a),
    [hcArg([1n, 2n, 3n], 'X')],
    emptyMeta
  );

  const multiDimXTwice = createLazyOperationBase(
    op((a, b) => a.div(b)),
    [hcArg([1n, 2n, 3n], 'X'), hcArg([2n, 4n, 6n], 'X')],
    emptyMeta
  );

  const multidimDivision = createLazyOperationBase(
    op((a, b) => a.div(b)),
    [hcArg([100n, 200n, 300n], 'X'), hcArg([1n, 2n, 3n], 'Y')],
    emptyMeta
  );

  it('can lowLevelGet into nested hypercubes', async () => {
    const nested2 = getColumnLike(
      await createLazyOperationBase(
        op((a) => a.add(N(100))),
        [[await multiDimX, ['X']]],
        emptyMeta
      )
    );
    expect(await (await nested2.lowLevelGet(0)).getData()).toEqual(N(101));

    const nested3 = getColumnLike(
      await createLazyOperationBase(
        op((a, b) => a.mul(N(100)).add(b)),
        [
          [await multiDimX, ['X']],
          [await multiDimX, ['X']],
        ],
        emptyMeta
      )
    );
    expect(await (await nested3.lowLevelGet(0)).getData()).toEqual(N(101));
    expect(await materializeOneResult(nested3.getData()))
      .toMatchInlineSnapshot(`
      [
        DeciNumber {
          "d": 1n,
          "infinite": false,
          "n": 101n,
          "s": 1n,
        },
        DeciNumber {
          "d": 1n,
          "infinite": false,
          "n": 202n,
          "s": 1n,
        },
        DeciNumber {
          "d": 1n,
          "infinite": false,
          "n": 303n,
          "s": 1n,
        },
      ]
    `);
  });

  it('uniqDimensions can find out what dimensions are involved and give them to ya', async () => {
    expect(await uniqDimensions(await getArgs(multiDimX)))
      .toMatchInlineSnapshot(`
      [
        "X",
      ]
    `);
    expect(await uniqDimensions(await getArgs(multiDimXTwice)))
      .toMatchInlineSnapshot(`
      [
        "X",
      ]
    `);
    expect(await uniqDimensions(await getArgs(multidimDivision)))
      .toMatchInlineSnapshot(`
      [
        "X",
        "Y",
      ]
    `);
  });

  it('can operate with one column', async () => {
    const operateWithOneD = await createLazyOperationBase(
      op((a, b) => a.add(b)),
      [hcArg([1n, 2n, 3n], 'X'), hcArg(100n, 0)],
      emptyMeta
    );

    expect(await materializeOneResult(operateWithOneD.getData()))
      .toMatchInlineSnapshot(`
      [
        DeciNumber {
          "d": 1n,
          "infinite": false,
          "n": 101n,
          "s": 1n,
        },
        DeciNumber {
          "d": 1n,
          "infinite": false,
          "n": 102n,
          "s": 1n,
        },
        DeciNumber {
          "d": 1n,
          "infinite": false,
          "n": 103n,
          "s": 1n,
        },
      ]
    `);

    const operateWithOneDReversed = await createLazyOperationBase(
      op((a, b) => a.add(b)),
      [hcArg(100n, 0), hcArg([1n, 2n, 3n], 'X')],
      emptyMeta
    );

    expect(await materializeOneResult(operateWithOneDReversed.getData()))
      .toMatchInlineSnapshot(`
      [
        DeciNumber {
          "d": 1n,
          "infinite": false,
          "n": 101n,
          "s": 1n,
        },
        DeciNumber {
          "d": 1n,
          "infinite": false,
          "n": 102n,
          "s": 1n,
        },
        DeciNumber {
          "d": 1n,
          "infinite": false,
          "n": 103n,
          "s": 1n,
        },
      ]
    `);
  });
});
