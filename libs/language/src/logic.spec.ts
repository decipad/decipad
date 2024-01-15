// eslint-disable-next-line no-restricted-imports
import { N } from '@decipad/number';
import { runCode } from '.';

describe('logic: force by itself', () => {
  it('can use force harmlessly', async () => {
    expect(await runCode(`force V1 <= V2`)).toMatchObject({
      type: {
        logicness: true,
      },
      value: {
        type: 'goal',
      },
    });
  });

  it('can use force wrecklessly', async () => {
    await expect(runCode(`force 3`)).rejects.toThrow('force: unexpected value');
  });
});

describe('logic: solve', () => {
  it('can solve unknown variable', async () => {
    expect(await runCode(`solve X`)).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [[undefined]],
      },
    });
  });

  it('can solve after force', async () => {
    expect(
      await runCode(
        `force X == 3
        solve X`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [[N(3)]],
      },
    });
  });
});
