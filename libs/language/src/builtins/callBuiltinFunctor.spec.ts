import Fraction from '@decipad/fraction';
import { AST } from '..';
import { Type, build as t } from '../type';
import { units } from '../utils';

import { callBuiltinFunctor } from './callBuiltinFunctor';

const nilPos = {
  line: 2,
  column: 0,
  char: 0,
};

const meter: AST.Unit = {
  unit: 'meter',
  exp: 1n,
  multiplier: new Fraction(1),
  known: true,
  start: nilPos,
  end: nilPos,
};

const second: AST.Unit = {
  unit: 'second',
  exp: 1n,
  multiplier: new Fraction(1),
  known: true,
  start: nilPos,
  end: nilPos,
};

describe('callBuiltin', () => {
  it('dateCmpFunctor', async () => {
    expect(
      await callBuiltinFunctor('dateequals', [t.date('month'), t.date('month')])
    ).toEqual(t.boolean());

    expect(
      (await callBuiltinFunctor('dategte', [t.date('day'), t.date('month')]))
        .errorCause
    ).not.toBeNull();
  });

  it('contains', async () => {
    expect(
      await callBuiltinFunctor('contains', [
        t.range(t.number([meter])),
        t.number(),
      ])
    ).toEqual(t.boolean());

    expect(
      await callBuiltinFunctor('contains', [
        t.range(t.number([meter])),
        t.number([meter]),
      ])
    ).toEqual(t.boolean());

    expect(
      await callBuiltinFunctor('contains', [
        await t.column(t.range(t.number([meter])), 3),
        t.number([meter]),
      ])
    ).toEqual(t.column(t.boolean(), 3));

    expect(
      await callBuiltinFunctor('contains', [
        t.range(t.number([meter])),
        await t.column(t.number([meter]), 3),
      ])
    ).toEqual(t.column(t.boolean(), 3));

    expect(
      (
        await callBuiltinFunctor('contains', [
          t.range(t.number([meter])),
          t.number([second]),
        ])
      ).errorCause
    ).not.toBeNull();

    expect(
      await callBuiltinFunctor('contains', [t.date('month'), t.date('day')])
    ).toEqual(t.boolean());

    expect(
      (
        await callBuiltinFunctor('contains', [
          t.number([meter]),
          t.range(t.number([meter])),
        ])
      ).errorCause
    ).not.toBeNull();
  });

  it('cat', async () => {
    expect(
      await callBuiltinFunctor('cat', [
        await t.column(t.number([meter]), 2),
        await t.column(t.number([meter]), 3),
      ])
    ).toEqual(t.column(t.number([meter]), 5));

    expect(
      await callBuiltinFunctor('cat', [
        t.number([meter]),
        await t.column(t.number([meter]), 3),
      ])
    ).toEqual(t.column(t.number([meter]), 4));

    expect(
      await callBuiltinFunctor('cat', [
        await t.column(t.number([meter]), 3),
        t.number([meter]),
      ])
    ).toEqual(t.column(t.number([meter]), 4));
  });

  it('first', async () => {
    expect(await callBuiltinFunctor('first', [t.number([meter])])).toEqual(
      t.number([meter])
    );

    expect(
      await callBuiltinFunctor('first', [await t.column(t.number([meter]), 3)])
    ).toEqual(t.number([meter]));
  });

  it('last', async () => {
    expect(await callBuiltinFunctor('last', [t.number([meter])])).toEqual(
      t.number([meter])
    );

    expect(
      await callBuiltinFunctor('last', [await t.column(t.number([meter]), 3)])
    ).toEqual(t.number([meter]));
  });

  it('errors', async () => {
    expect(
      (await callBuiltinFunctor('unknownFn', [t.number()])).errorCause
    ).not.toBeNull();

    expect(
      (await callBuiltinFunctor('if', [t.number()])).errorCause
    ).not.toBeNull();
  });
});

interface TestBuilderArgs {
  type: 'string' | 'boolean' | 'number';
  unit?: AST.Unit[] | null;
}
type Builder = (a: TestBuilderArgs) => Promise<Type>;
// build, build2, build3, and buildOut will switch dimensionality to test propagation
type Test = (
  build: Builder,
  build2: Builder,
  build3: Builder,
  buildOut: Builder
) => Promise<void>;

const typeDimTests: Record<string, Test> = {
  binopFunctor: async (build, build2, _, buildOut) => {
    const n = await build({ type: 'number' });
    const n2 = await build2({ type: 'number' });
    const out = await buildOut({ type: 'number' });

    expect(await callBuiltinFunctor('+', [n, n2])).toEqual(out);
  },
  cmpFunctor: async (build, build2, _, buildOut) => {
    const n = await build({ type: 'number' });
    const n2 = await build2({ type: 'number' });
    const out = await buildOut({ type: 'boolean' });

    expect(await callBuiltinFunctor('>', [n, n2])).toEqual(out);

    expect(
      await callBuiltinFunctor('>', [
        await build({ type: 'number', unit: [meter] }),
        await build2({ type: 'number', unit: [meter] }),
      ])
    ).toEqual(out);

    expect(
      await callBuiltinFunctor('>', [
        await build({ type: 'number', unit: [meter] }),
        await build2({ type: 'number', unit: null }),
      ])
    ).toEqual(out);

    expect(
      (
        await callBuiltinFunctor('>', [
          await build({ type: 'number', unit: [meter] }),
          await build2({ type: 'number', unit: [second] }),
        ])
      ).errorCause?.spec
    ).toHaveProperty('expectedUnit', [units(meter), units(second)]);
  },
  if: async (build, build2, build3, buildOut) => {
    expect(
      callBuiltinFunctor('if', [
        await build({ type: 'boolean' }),
        await build2({ type: 'number' }),
        await build3({ type: 'number' }),
      ])
    ).toEqual(buildOut({ type: 'number' }));

    expect(
      (
        await callBuiltinFunctor('if', [
          await build({ type: 'boolean' }),
          await build2({ type: 'string' }),
          await build3({ type: 'number' }),
        ])
      ).errorCause
    ).not.toBeNull();
  },
};

for (const [testName, testFn] of Object.entries(typeDimTests)) {
  const buildScalar = async ({ type, unit }: TestBuilderArgs) => {
    if (type === 'number') {
      return t.number(unit);
    } else {
      return t[type]();
    }
  };
  const build1D = async (args: TestBuilderArgs) =>
    t.column(await buildScalar(args), 42);
  const build2D = async (args: TestBuilderArgs) =>
    t.column(await build1D(args), 42);
  const build3D = async (args: TestBuilderArgs) =>
    t.column(await build2D(args), 42);

  /* eslint-disable jest/expect-expect */
  it(`${testName} - Scalar`, async () => {
    await testFn(buildScalar, buildScalar, buildScalar, buildScalar);
  });

  it(`${testName} - 1D`, async () => {
    await testFn(build1D, build1D, build1D, build1D);
  });

  it(`${testName} - Scalar mixed with 1D`, async () => {
    await testFn(buildScalar, build1D, build1D, build1D);
  });

  it(`${testName} - 2D`, async () => {
    await testFn(build2D, build2D, build2D, build2D);
  });

  it(`${testName} - Scalar mixed with 2D`, async () => {
    await testFn(buildScalar, build2D, build2D, build2D);
  });

  it(`${testName} - Scalar mixed with 3D`, async () => {
    await testFn(buildScalar, build3D, build3D, build3D);
  });

  it(`${testName} - 1D mixed with 3D`, async () => {
    await testFn(build1D, build3D, build3D, build3D);
  });
  /* eslint-enable jest/expect-expect */
}
