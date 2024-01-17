// eslint-disable-next-line no-restricted-imports
import { logic } from '@decipad/language-types';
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
        value: [],
      },
    });
  });

  it('can solve after force equals', async () => {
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
        value: [N(3)],
      },
    });
  });

  it('can solve after force gt', async () => {
    expect(
      await runCode(
        `force X > 3
         solve X`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [
          {
            max: logic.inf,
            min: N(3),
            type: 'domain',
          },
        ],
      },
    });
  });

  it('can solve after several convergent forces', async () => {
    expect(
      await runCode(
        `force X > 3
         force X < 5
         solve X`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [
          {
            max: N(5),
            min: N(3),
            type: 'domain',
          },
        ],
      },
    });
  });

  it('can solve after indirection forces', async () => {
    expect(
      await runCode(
        `force X == 3
         force Y > X
         solve Y`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [
          {
            max: logic.inf,
            min: N(3),
            type: 'domain',
          },
        ],
      },
    });
  });

  it('can solve combining forces', async () => {
    expect(
      await runCode(
        `force Y > X
         force X + 1 == 3
         solve Y`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [
          {
            max: logic.inf,
            min: N(2),
            type: 'domain',
          },
        ],
      },
    });
  });

  it('can solve conjunction', async () => {
    expect(
      await runCode(
        `force X > 3 and X < 5
         solve X`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [
          {
            max: N(5),
            min: N(3),
            type: 'domain',
          },
        ],
      },
    });
  });

  it('can solve disjunction', async () => {
    expect(
      await runCode(
        `force X > 3 or X < 5
         solve X`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [
          {
            max: logic.inf,
            min: N(3),
            type: 'domain',
          },
          {
            max: N(5),
            min: N(3),
            type: 'domain',
          },
          {
            max: N(5),
            min: logic.minusInf,
            type: 'domain',
          },
        ],
      },
    });
  });

  it('can use existing variables outside of force', async () => {
    expect(
      await runCode(
        `X = 3
        solve X`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [N(3)],
      },
    });
  });

  it('can combine existing variable and force', async () => {
    expect(
      await runCode(
        `X = 3
        force X > 4
        solve X`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [],
      },
    });
  });

  it('can combine existing variable and force 2', async () => {
    expect(
      await runCode(
        `X = 3
        force Y > X
        solve Y`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [
          {
            max: logic.inf,
            min: N(3),
            type: 'domain',
          },
        ],
      },
    });
  });

  it('can use add', async () => {
    expect(
      await runCode(
        `force X + 3 == 5
        solve X`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [N(2)],
      },
    });
  });

  it('can use subtract', async () => {
    expect(
      await runCode(
        `force X - 3 == 5
        solve X`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [N(8)],
      },
    });
  });
});

describe('inequations', () => {
  it('can use add in inequations', async () => {
    expect(
      await runCode(
        `force X + 3 > 5
        solve X`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [
          {
            max: logic.inf,
            min: N(2),
            type: 'domain',
          },
        ],
      },
    });
  });

  it.only('can use mul in inequations', async () => {
    expect(
      await runCode(
        `force X * 3 > 9
        solve X`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [
          {
            max: logic.inf,
            min: N(2),
            type: 'domain',
          },
        ],
      },
    });
  });
});
