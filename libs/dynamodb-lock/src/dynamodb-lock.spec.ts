/* eslint-env jest */
/* eslint-disable jest/no-done-callback */
import { testWithSandbox as test } from '@decipad/backend-test-sandbox';

test('dynamodb lock', (ctx) => {
  it('works for an unexisting record', async () => {
    expect(ctx).toBeDefined();
  });
});
