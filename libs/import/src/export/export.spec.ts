import { IdentifiedResult } from '@decipad/remote-computer';
import { runCode, serializeResult } from '@decipad/language';
import { exportProgram } from './export';

describe('Export computer results', () => {
  it('returns empty on no results', async () => {
    expect(
      exportProgram({
        blockResults: {},
        indexLabels: new Map(),
      })
    ).toMatchInlineSnapshot(`[]`);
  });
  it('returns simple number result', async () => {
    const statement = await runCode('x = 1 + 1');
    const res: IdentifiedResult = {
      type: 'computer-result',
      id: '1',
      result: serializeResult(statement.type, statement.value),
      epoch: 1n,
    };

    expect(
      exportProgram({
        blockResults: {
          '1': res,
        },
        indexLabels: new Map(),
      })
    ).toMatchInlineSnapshot(`
      [
        {
          "id": "1",
          "result": {
            "type": "number",
            "unit": null,
            "value": 2,
          },
          "varName": "no-varname-for-now",
        },
      ]
    `);
  });
  it('returns more complex numbers', async () => {
    const statement1 = await runCode('x = 1 + 3 kilometers');
    const statement2 = await runCode(
      'y = 50 tonys per computer * 5 tonys per computer'
    );
    const res1: IdentifiedResult = {
      type: 'computer-result',
      id: '1',
      result: serializeResult(statement1.type, statement1.value),
      epoch: 1n,
    };
    const res2: IdentifiedResult = {
      type: 'computer-result',
      id: '2',
      result: serializeResult(statement2.type, statement2.value),
      epoch: 1n,
    };

    expect(
      exportProgram({
        blockResults: {
          '1': res1,
          '2': res2,
        },
        indexLabels: new Map(),
      })
    ).toMatchInlineSnapshot(`
      [
        {
          "id": "1",
          "result": {
            "type": "number",
            "unit": "kmeters",
            "value": 3001,
          },
          "varName": "no-varname-for-now",
        },
        {
          "id": "2",
          "result": {
            "type": "number",
            "unit": "computers^-2 * tonys^2",
            "value": 250,
          },
          "varName": "no-varname-for-now",
        },
      ]
    `);
  });
});
