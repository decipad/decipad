import {
  decilang,
  getExprRef,
  getRemoteComputer,
} from '@decipad/remote-computer';
import { inferColumn } from './inferColumn';

it('infer column with percentages', async () => {
  const computer = getRemoteComputer();
  let result = await inferColumn(computer, [100, 200, 300]);
  expect(result).toMatchInlineSnapshot(`
    Object {
      "kind": "number",
      "unit": null,
    }
  `);

  result = await inferColumn(computer, ['100%', '20', '30']);
  expect(result).toMatchInlineSnapshot(`
    Object {
      "kind": "number",
      "numberFormat": "percentage",
    }
  `);
});

it.only('infers columns with references to other variables', async () => {
  const computer = getRemoteComputer();
  const exp = decilang`x = 5`;

  computer.pushCompute({
    program: [
      {
        type: 'identified-block',
        id: '1',
        block: {
          id: '1',
          type: 'block',
          args: [exp],
        },
      },
    ],
  });

  await expect(inferColumn(computer, [getExprRef('1')])).resolves
    .toMatchInlineSnapshot(`
    Object {
      "kind": "number",
      "unit": Array [
        Object {
          "exp": DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 1n,
            "s": 1n,
          },
          "known": false,
          "multiplier": DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 1n,
            "s": 1n,
          },
          "unit": "exprRef_1",
        },
      ],
    }
  `);
});
