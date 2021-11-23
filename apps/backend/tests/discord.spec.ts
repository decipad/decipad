import { testWithSandbox as test } from '@decipad/backend-test-sandbox';

test('discord', (ctx) => {
  it('discards request without sec headers', async () => {
    const response = await ctx.http.fetch('/api/discord', {
      method: 'POST',
      body: JSON.stringify({}),
    });

    expect(response.ok).toBe(false);
    expect(response.status).toBe(401);
  });
});
