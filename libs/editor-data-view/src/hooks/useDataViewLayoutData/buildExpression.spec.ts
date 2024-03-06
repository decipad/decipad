import { runCode } from '@decipad/computer';
import { N } from '@decipad/number';
import { buildExpression } from './buildExpression';

describe('buildExpression', () => {
  it('empty query just returns table', async () => {
    const result = await runCode(`
      Table = {Col1 = ["a","b","c"], Col2 = [1,2,3]}
      ${buildExpression('Table', 'Col1', [])}
    `);
    expect(result.value).toMatchObject([
      ['a', 'b', 'c'],
      [N(1), N(2), N(3)],
    ]);
  });
});
