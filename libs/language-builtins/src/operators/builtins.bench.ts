// eslint-disable-next-line import/no-extraneous-dependencies
import { describe, bench } from 'vitest';
import { operators } from './operators';
import { FullBuiltinSpec } from '../types';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import { makeContext } from '../utils/testUtils';

const getNums = (n: number, scalar = 10) =>
  Value.fromJS(
    Array(n)
      .fill(0)
      .map(() => Math.random() * scalar)
  );

describe('sum', () => {
  bench('10_000 numbers', async () => {
    await (operators.total as FullBuiltinSpec).fnValues?.(
      [getNums(10_000)],
      [],
      makeContext(),
      []
    );
  });

  bench('100_000 numbers', async () => {
    await (operators.total as FullBuiltinSpec).fnValues?.(
      [getNums(100_000)],
      [],
      makeContext(),
      []
    );
  });
});

describe('sumif', () => {
  bench('10_000 numbers (random)', async () => {
    await (operators.sumif as FullBuiltinSpec).fnValues?.(
      [
        getNums(10_000),
        Value.fromJS(
          Array(10_000)
            .fill(0)
            .map(() => Math.random() > 0.5)
        ),
      ],
      [],
      makeContext(),
      []
    );
  });

  bench('10_000 numbers (all true)', async () => {
    await (operators.sumif as FullBuiltinSpec).fnValues?.(
      [
        getNums(10_000),
        Value.fromJS(
          Array(10_000)
            .fill(0)
            .map(() => true)
        ),
      ],
      [],
      makeContext(),
      []
    );
  });

  bench('10_000 numbers (all false)', async () => {
    await (operators.sumif as FullBuiltinSpec).fnValues?.(
      [
        getNums(10_000),
        Value.fromJS(
          Array(10_000)
            .fill(0)
            .map(() => false)
        ),
      ],
      [],
      makeContext(),
      []
    );
  });

  bench('100_000 numbers (random)', async () => {
    await (operators.sumif as FullBuiltinSpec).fnValues?.(
      [
        getNums(100_000),
        Value.fromJS(
          Array(100_000)
            .fill(0)
            .map(() => Math.random() > 0.5)
        ),
      ],
      [],
      makeContext(),
      []
    );
  });

  bench('100_000 numbers (all true)', async () => {
    await (operators.sumif as FullBuiltinSpec).fnValues?.(
      [
        getNums(100_000),
        Value.fromJS(
          Array(100_000)
            .fill(0)
            .map(() => true)
        ),
      ],
      [],
      makeContext(),
      []
    );
  });

  bench('100_000 numbers (all false)', async () => {
    await (operators.sumif as FullBuiltinSpec).fnValues?.(
      [
        getNums(100_000),
        Value.fromJS(
          Array(100_000)
            .fill(0)
            .map(() => false)
        ),
      ],
      [],
      makeContext(),
      []
    );
  });
});

describe('sort', () => {
  bench('10_000 numbers', async () => {
    await (operators.sort as FullBuiltinSpec).fnValues?.(
      [getNums(10_000)],
      [],
      makeContext(),
      []
    );
  });

  bench('100_000 numbers', async () => {
    await (operators.sort as FullBuiltinSpec).fnValues?.(
      [getNums(100_000)],
      [],
      makeContext(),
      []
    );
  });
});

describe('unique', () => {
  bench('100 numbers (random)', async () => {
    await (operators.unique as FullBuiltinSpec).fnValues?.(
      [getNums(100)],
      [],
      makeContext(),
      []
    );
  });

  bench('500 numbers (same)', async () => {
    await (operators.unique as FullBuiltinSpec).fnValues?.(
      [getNums(500, 0)],
      [],
      makeContext(),
      []
    );
  });

  bench('100 numbers (random)', async () => {
    await (operators.unique as FullBuiltinSpec).fnValues?.(
      [getNums(100)],
      [],
      makeContext(),
      []
    );
  });

  bench('500 numbers (same)', async () => {
    await (operators.unique as FullBuiltinSpec).fnValues?.(
      [getNums(500, 0)],
      [],
      makeContext(),
      []
    );
  });
});

describe('reverse', () => {
  bench('10_000 numbers', async () => {
    await (operators.reverse as FullBuiltinSpec).fnValues?.(
      [getNums(10_000)],
      [],
      makeContext(),
      []
    );
  });

  bench('100_000 numbers', async () => {
    await (operators.reverse as FullBuiltinSpec).fnValues?.(
      [getNums(100_000)],
      [],
      makeContext(),
      []
    );
  });
});

describe('equality', () => {
  bench('1_000 numbers (equal)', async () => {
    await (operators['=='] as FullBuiltinSpec).fnValues?.(
      [getNums(1_000, 0), getNums(10_000, 0)],
      [],
      makeContext(),
      []
    );
  });

  bench('1_000 numbers (not equal)', async () => {
    await (operators['=='] as FullBuiltinSpec).fnValues?.(
      [getNums(1_000), getNums(10_000)],
      [],
      makeContext(),
      []
    );
  });
});

describe('average', () => {
  bench('10_000 numbers', async () => {
    await (operators.average as FullBuiltinSpec).fnValues?.(
      [getNums(10_000)],
      [],
      makeContext(),
      []
    );
  });

  bench('100_000 numbers', async () => {
    await (operators.average as FullBuiltinSpec).fnValues?.(
      [getNums(100_000)],
      [],
      makeContext(),
      []
    );
  });
});

describe('mediam', () => {
  bench('10_000 numbers', async () => {
    await (operators.median as FullBuiltinSpec).fnValues?.(
      [getNums(10_000)],
      [],
      makeContext(),
      []
    );
  });

  bench('100_000 numbers', async () => {
    await (operators.median as FullBuiltinSpec).fnValues?.(
      [getNums(100_000)],
      [],
      makeContext(),
      []
    );
  });
});
