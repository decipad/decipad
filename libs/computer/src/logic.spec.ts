import { getDefined } from '@decipad/utils';
import { Computer } from './computer';
import { getIdentifiedBlocks } from './testUtils';

describe('logic', () => {
  it('can solve eq to its value', async () => {
    const computer = new Computer();
    const program = getIdentifiedBlocks('force A == 3', 'solve A');
    const r1 = getDefined(await computer.computeRequest({ program }));
    expect(r1.blockResults['block-1']?.result?.value).toMatchInlineSnapshot(`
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

  it('can solve var to its value', async () => {
    const computer = new Computer();
    const program = getIdentifiedBlocks('A = 3', 'solve A');
    const r1 = getDefined(await computer.computeRequest({ program }));
    expect(r1.blockResults['block-1']?.result?.value).toMatchInlineSnapshot(`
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

  it('can solve var to its value and then switch to force equality', async () => {
    const computer = new Computer();
    const program = getIdentifiedBlocks('A = 3', 'solve A');
    const r1 = getDefined(await computer.computeRequest({ program }));
    expect(r1.blockResults['block-1']?.result?.value).toMatchInlineSnapshot(`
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
    const program2 = getIdentifiedBlocks('force A == 3', 'solve A');
    [program[0]] = program2;
    const r2 = getDefined(await computer.computeRequest({ program }));
    expect(r2.blockResults['block-1']).toMatchInlineSnapshot(`
      Object {
        "epoch": 2n,
        "id": "block-1",
        "result": Object {
          "type": Object {
            "kind": "solution",
          },
          "value": Object {
            "type": "solutions",
            "value": Array [
              DeciNumber {
                "d": 1n,
                "infinite": false,
                "n": 3n,
                "s": 1n,
              },
            ],
          },
        },
        "type": "computer-result",
        "usedNames": Array [],
        "visibleVariables": Object {
          "global": Set {
            "exprRef_block_0",
            "exprRef_block_1",
          },
          "local": Set {},
        },
      }
    `);
  });
});
