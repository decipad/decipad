import { expect, describe, it } from 'vitest';
// eslint-disable-next-line no-restricted-imports
import { getExprRef, getComputer } from '@decipad/computer';
import { inferColumn } from './inferColumn';
import { getIdentifiedBlocks } from '../../computer/src/testUtils';

it('infer column with percentages', async () => {
  const computer = getComputer();
  let result = await inferColumn(computer, [100, 200, 300]);
  expect(result).toMatchInlineSnapshot(`
    {
      "kind": "number",
      "unit": null,
    }
  `);

  result = await inferColumn(computer, ['100%', '20', '30']);
  expect(result).toMatchInlineSnapshot(`
    {
      "kind": "number",
      "numberFormat": "percentage",
    }
  `);
});

it('infers columns with references to other variables', async () => {
  const computer = getComputer();
  const program = getIdentifiedBlocks('x = 1');
  const { id } = program[0];

  await computer.computeDeltaRequest({
    program: {
      upsert: program,
    },
  });

  await expect(inferColumn(computer, [getExprRef(id)])).resolves.toMatchObject({
    kind: 'number',
    unit: null,
  });
});

//
// This is because it seems to cause more problems than its worth.
// If you write 'false' getting a checkmark is nice, but imagine
// this comes from a variable. Annoying.
//
it('doesnt infer booleans', async () => {
  const computer = getComputer();
  const result = await inferColumn(computer, ['true'], {
    doNotInferBoolean: true,
  });

  expect(result).toMatchObject({
    kind: 'string',
  });
});

it('infers booleans by default', async () => {
  const computer = getComputer();
  const result = await inferColumn(computer, ['true']);

  expect(result).toMatchObject({
    kind: 'boolean',
  });
});
