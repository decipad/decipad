import { runCode } from '@decipad/computer';
import { N } from '@decipad/number';
import { buildExpression } from './buildExpression';
import { Column } from '../../types';

describe('buildExpression', () => {
  it('empty query just returns table', async () => {
    const columns: Column[] = [
      {
        blockId: 'Column1',
        type: { kind: 'string' },
        value: ['a', 'b', 'c'],
        name: 'Column1',
      },
    ];
    const result = await runCode(`
      Table = {Column1 = ["a","b","c"], Column2 = [1,2,3]}
      ${buildExpression('Table', 'Column1', [], columns, undefined)}
    `);
    expect(result.value).toMatchObject(['a', 'b', 'c']);
  });

  it('empty filter with roundings', async () => {
    const columns: Column[] = [
      {
        blockId: 'Column2',
        type: { kind: 'string' },
        value: [N(1.23), N(4.56), N(7.89)],
        name: 'Column2',
      },
    ];
    const result = await runCode(`
      Table = {Column1 = ["a","b","c"], Column2 = [1.23,4.56,7.89]}
      ${buildExpression('Table', 'Column2', [], columns, '1')}
    `);
    expect(result.value).toMatchObject([N(1.2), N(4.6), N(7.9)]);
  });

  it('filter string field', async () => {
    const columns: Column[] = [
      {
        blockId: 'Column1',
        type: { kind: 'string' },
        value: ['a', 'b', 'c'],
        name: 'Column1',
      },
    ];
    const result = await runCode(`
      Table = {Column1 = ["a","b","c"], Column2 = [1,2,3]}
      ${buildExpression(
        'Table',
        'Column1',
        [{ operation: 'in', valueOrValues: ['a', 'b'] }],
        columns,
        undefined
      )}
    `);
    expect(result.value).toMatchObject(['a', 'b']);

    const result2 = await runCode(`
      Table = {Column1 = ["a","b","c"], Column2 = [1,2,3]}
      ${buildExpression(
        'Table',
        'Column2',
        [{ operation: 'in', valueOrValues: ['a', 'b'] }],
        columns,
        undefined
      )}
    `);
    expect(result2.value).toMatchObject([N(1), N(2)]);
  });
});
