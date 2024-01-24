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
        value: [[N(3), N(Infinity)]],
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
        value: [[N(3), N(5)]],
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
        value: [[N(3), N(Infinity)]],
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
        value: [[N(2), N(Infinity)]],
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
        value: [[N(3), N(5)]],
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
          [N(3), N(Infinity)],
          [N(3), N(5)],
          [N(-Infinity), N(5)],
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
        value: [[N(3), N(Infinity)]],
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

  it('can use both', async () => {
    expect(
      await runCode(
        `force X - 3 + 1 == 5
        solve X`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [N(7)],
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
        value: [[N(2), N(Infinity)]],
      },
    });
  });

  it('can use mul in inequations', async () => {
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
        value: [[N(3), N(Infinity)]],
      },
    });
  });
});

describe('user function calls', () => {
  it('can solve user function call that returns a static value', async () => {
    expect(
      (
        await runCode(
          `
        Function(X) = 1
        force MyVar == Function(3)
        solve MyVar`
        )
      ).value
    ).toMatchInlineSnapshot(`
      Object {
        "type": "solutions",
        "value": Array [
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 1n,
            "s": 1n,
          },
        ],
      }
    `);
  });

  it('can solve user function call that returns a static value forcing >', async () => {
    expect(
      (
        await runCode(
          `
        Function(X) = 1
        force MyVar > Function(3)
        solve MyVar`
        )
      ).value
    ).toMatchInlineSnapshot(`
      Object {
        "type": "solutions",
        "value": Array [
          Array [
            DeciNumber {
              "d": 1n,
              "infinite": false,
              "n": 1n,
              "s": 1n,
            },
            DeciNumber {
              "d": undefined,
              "infinite": true,
              "n": undefined,
              "s": 1n,
            },
          ],
        ],
      }
    `);
  });

  it('can solve user function call that returns a static value that is also used elsewhere', async () => {
    expect(
      (
        await runCode(
          `
          Function(X) = 1
          force MyVar == Function(3) + 1
          force MyVar2 == Function(6) + 2
          solve MyVar2`
        )
      ).value
    ).toMatchInlineSnapshot(`
      Object {
        "type": "solutions",
        "value": Array [
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 3n,
            "s": 1n,
          },
        ],
      }
    `);
  });

  it('can solve user function call', async () => {
    expect(
      (
        await runCode(
          `
          Function(X) = X
          force MyVar == Function(3)
          solve MyVar`
        )
      ).value
    ).toMatchInlineSnapshot(`
      Object {
        "type": "solutions",
        "value": Array [
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 3n,
            "s": 1n,
          },
        ],
      }
    `);
  });

  it('can solve user function call that forces with >', async () => {
    expect(
      (
        await runCode(
          `
          Function(X) = X
          force MyVar > Function(3)
          solve MyVar`
        )
      ).value
    ).toMatchInlineSnapshot(`
      Object {
        "type": "solutions",
        "value": Array [
          Array [
            DeciNumber {
              "d": 1n,
              "infinite": false,
              "n": 3n,
              "s": 1n,
            },
            DeciNumber {
              "d": undefined,
              "infinite": true,
              "n": undefined,
              "s": 1n,
            },
          ],
        ],
      }
    `);
  });

  it('can solve user function call with more complex body', async () => {
    expect(
      (
        await runCode(
          `
        Function(X) = X + 1
        force MyVar == Function(3)
        solve MyVar`
        )
      ).value
    ).toMatchInlineSnapshot(`
      Object {
        "type": "solutions",
        "value": Array [
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 4n,
            "s": 1n,
          },
        ],
      }
    `);
  });

  it("can solve user function call that's used elsewhere", async () => {
    expect(
      (
        await runCode(
          `
        Function(X) = X + 1
        force MyVar == Function(3)
        force MyVar2 == Function(10) + 1
        solve MyVar2`
        )
      ).value
    ).toMatchInlineSnapshot(`
      Object {
        "type": "solutions",
        "value": Array [
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 12n,
            "s": 1n,
          },
        ],
      }
    `);
  });
});

describe('if then else', () => {
  it('can solve if then else with static values', async () => {
    expect(
      (
        await runCode(
          `
          force MyVar == (if 3 > 5 then 1 else 2)
          solve MyVar`
        )
      ).value
    ).toMatchInlineSnapshot(`
      Object {
        "type": "solutions",
        "value": Array [
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 2n,
            "s": 1n,
          },
        ],
      }
    `);
  });

  it('can solve if then else with ref to static value', async () => {
    expect(
      (
        await runCode(
          `
          force MyVar1 == 10
          force MyVar2 == (if MyVar1 > 5 then 1 else 2)
          solve MyVar2`
        )
      ).value
    ).toMatchInlineSnapshot(`
      Object {
        "type": "solutions",
        "value": Array [
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 1n,
            "s": 1n,
          },
        ],
      }
    `);
  });

  it('can solve if then else with ref to domain value', async () => {
    expect(
      (
        await runCode(
          `
          force MyVar1 > 10
          force MyVar2 == (if MyVar1 > 5 then 1 else 2)
          solve MyVar2`
        )
      ).value
    ).toMatchInlineSnapshot(`
      Object {
        "type": "solutions",
        "value": Array [
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 1n,
            "s": 1n,
          },
        ],
      }
    `);
  });

  it('can solve if then else with ref to domain value 2', async () => {
    expect(
      (
        await runCode(
          `
          force MyVar1 < 3
          force MyVar2 == (if MyVar1 > 5 then 1 else 2)
          solve MyVar2`
        )
      ).value
    ).toMatchInlineSnapshot(`
      Object {
        "type": "solutions",
        "value": Array [
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 2n,
            "s": 1n,
          },
        ],
      }
    `);
  });

  it('can solve if then else with ref to domain value 3', async () => {
    expect(
      (
        await runCode(
          `
          force MyVar1 < 10
          force MyVar2 == (if MyVar1 > 5 then 1 else 2)
          solve MyVar2`
        )
      ).value
    ).toMatchInlineSnapshot(`
      Object {
        "type": "solutions",
        "value": Array [
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 1n,
            "s": 1n,
          },
        ],
      }
    `);
  });
});
