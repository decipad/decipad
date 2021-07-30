/* eslint-env jest */

import test from './sandbox';
import fs from 'fs';
import path from 'path';

test('the storybook handler', ({ http: { call } }) => {
  beforeAll(() => {
    const storyBookEntryFilePath = path.join(
      __dirname,
      '..',
      'public',
      '.storybook',
      'index.html'
    );
    if (!fs.existsSync(storyBookEntryFilePath)) {
      fs.writeFileSync(storyBookEntryFilePath, 'hello');
    }
  });

  it.each(['/.storybook/', '/.storybook'])(
    'redirects %s to the storybook index.html',
    async (path) => {
      const resp = await call(path);
      expect(resp.redirected).toBe(true);
      expect(new URL(resp.url).pathname).toBe('/.storybook/index.html');
    }
  );
});
