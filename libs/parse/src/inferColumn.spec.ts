import { getExprRef, getRemoteComputer } from '@decipad/remote-computer';
import { inferColumn } from './inferColumn';
import { getIdentifiedBlocks } from '../../computer/src/testUtils';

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

it('infers columns with references to other variables', async () => {
  const computer = getRemoteComputer();
  const program = getIdentifiedBlocks('x = 1');
  const { id } = program[0];

  await computer.computeRequest({
    program,
  });

  await expect(inferColumn(computer, [getExprRef(id)])).resolves.toMatchObject({
    kind: 'number',
    unit: null,
  });
});
