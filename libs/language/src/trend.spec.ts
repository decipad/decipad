import { expect, describe, it } from 'vitest';
import DeciNumber, { N } from '@decipad/number';
import { serializeType } from '.';
import { runCodeForVariables } from './testUtils';
import type { Result } from '@decipad/language-interfaces';

describe('trend builtin', () => {
  it('works for columns', async () => {
    const results = await runCodeForVariables(
      `
        TrendResult = trend([4, 40, 400])
      `,
      ['TrendResult']
    );
    const treeResultValue = results.variables
      .TrendResult as Result.Result<'trend'>['value'];
    const treeResultType = serializeType(
      results.types.TrendResult
    ) as Result.Result<'tree'>['type'];

    expect(treeResultType.kind).toBe('trend');
    expect(treeResultValue.first).toBeInstanceOf(DeciNumber);
    expect(treeResultValue.last).toBeInstanceOf(DeciNumber);
    expect(treeResultValue.diff).toBeInstanceOf(DeciNumber);
    expect(treeResultValue.first).toMatchObject(N(4));
    expect(treeResultValue.last).toMatchObject(N(400));
    expect(treeResultValue.diff).toMatchObject(N(396));
  });
});
