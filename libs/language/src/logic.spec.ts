// eslint-disable-next-line no-restricted-imports
import { runCode } from '.';

// https://observablehq.com/d/0c4bca59558d2985
describe('logic: force by itself', () => {
  it('can use force harmlessly', async () => {
    expect(
      await runCode(
        `
          force V1 <= V2
          `
      )
    ).toMatchObject({
      type: {
        logicness: true,
      },
      value: {
        type: 'goal',
      },
    });
  });

  it('can use force wrecklessly', async () => {
    await expect(
      runCode(
        `
          force 3
          `
      )
    ).rejects.toThrow('force: unexpected value');
  });
});

describe('logic: solve', () => {
  it.skip('can solve simple value', () => {});
});
