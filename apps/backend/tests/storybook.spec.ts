/* eslint-env jest */

import test from './sandbox/test';

test('the storybook handler', ({ http: { call } }) => {
  it.each(['/.storybook/', '/.storybook'])(
    'redirects %s to the storybook index.html',
    async (path) => {
      const resp = await call(path);
      expect(resp.redirected).toBe(true);
      expect(new URL(resp.url).pathname).toBe('/.storybook/index.html');
    }
  );
});
