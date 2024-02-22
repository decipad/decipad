import { getExprRef, getRemoteComputer } from '@decipad/remote-computer';
import { inferNumber } from './inferNumber';
import { getIdentifiedBlocks } from '../../computer/src/testUtils';

describe('infer number with expression ref', () => {
  it('parses type as number', async () => {
    const computer = getRemoteComputer();
    const program = getIdentifiedBlocks('x = 5');
    const [id1] = program.map((p) => p.id);

    await computer.computeRequest({
      program,
    });

    await expect(inferNumber(computer, getExprRef(id1))).resolves.toMatchObject(
      {
        type: {
          kind: 'number',
          unit: null,
        },
      }
    );
  });

  it('parses as unit if ID is not found in the computer', async () => {
    const computer = getRemoteComputer();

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

  it('parses units if original variables have units', async () => {
    const computer = getRemoteComputer();
    const program = getIdentifiedBlocks('x = 5 grams', 'y = x + 10');
    const [id1, id2] = program.map((p) => p.id);

    await computer.computeRequest({
      program,
    });

    await expect(
      inferNumber(computer, `${getExprRef(id1)} + ${getExprRef(id2)}`)
    ).resolves.toMatchObject({
      type: {
        kind: 'number',
        unit: [
          {
            baseQuantity: 'mass',
            baseSuperQuantity: 'mass',
            exp: {
              d: 1n,
              infinite: false,
              n: 1n,
              s: 1n,
            },
            known: true,
            multiplier: {
              d: 1n,
              infinite: false,
              n: 1n,
              s: 1n,
            },
            unit: 'grams',
          },
        ],
      },
    });
  });
});
