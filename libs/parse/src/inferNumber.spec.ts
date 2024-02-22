import {
  decilang,
  getExprRef,
  getRemoteComputer,
} from '@decipad/remote-computer';
import { inferNumber } from './inferNumber';

describe('infer number with expression ref', () => {
  const computer = getRemoteComputer();
  const exp1 = decilang`x = 5`;
  const exp2 = decilang`y = 10`;

  computer.pushCompute({
    program: [
      {
        type: 'identified-block',
        id: 'id1',
        block: {
          id: 'id1',
          type: 'block',
          args: [exp1],
        },
      },
      {
        type: 'identified-block',
        id: 'id',
        block: {
          id: 'id',
          type: 'block',
          args: [exp2],
        },
      },
    ],
  });

  it.only('parses type as number (when ID doesnt contain numbers)', async () => {
    expect(computer.getVarResult$.get('x')).toMatchInlineSnapshot(`
      Object {
        "epoch": 1n,
        "id": "",
        "result": Object {
          "type": Object {
            "kind": "pending",
          },
          "value": Symbol(unknown),
        },
        "type": "computer-result",
      }
    `);

    await expect(
      inferNumber(computer, getExprRef('id'))
    ).resolves.toMatchObject({
      type: {
        kind: 'number',
        unit: null,
      },
    });
  });

  it('parses type as number (when ID contains numbers)', async () => {
    await expect(
      inferNumber(computer, getExprRef('id1'))
    ).resolves.toMatchObject({
      type: {
        kind: 'number',
        unit: null,
      },
    });
  });

  it('parses as unit if ID is not found in the computer', async () => {
    await expect(
      inferNumber(computer, `1 ${getExprRef('notId')}`)
    ).resolves.toMatchObject({
      type: {
        kind: 'number',
        unit: [
          {
            exp: {
              d: 1n,
              infinite: false,
              n: 1n,
              s: 1n,
            },
            known: false,
            multiplier: {
              d: 1n,
              infinite: false,
              n: 1n,
              s: 1n,
            },
            unit: 'exprRef_notIds',
          },
        ],
      },
    });
  });
});
