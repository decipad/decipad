/* eslint-env jest */

import fs from 'fs';
import path from 'path';
import { sync as mkdirp } from 'mkdirp';
import test from './sandbox';
import fs from 'fs';
import path from 'path';

test('the storybook handler', ({ test: it, http: { call: fetch } }) => {
  beforeAll(() => {
    const storyBookEntryFolder = path.join(
      __dirname,
      '..',
      'public',
      '.storybook'
    );
    const storyBookEntryFilePath = path.join(
      storyBookEntryFolder,
      'index.html'
    );
    if (!fs.existsSync(storyBookEntryFilePath)) {
      mkdirp(storyBookEntryFolder);
      fs.writeFileSync(storyBookEntryFilePath, 'hello');
    }
  });

  it.each(['/.storybook/', '/.storybook'])(
    'redirects %s to the storybook index.html',
    async (path) => {
      const resp = await fetch(path);
      expect(resp.redirected).toBe(true);
      expect(new URL(resp.url).pathname).toBe('/.storybook/index.html');
    }
  );
});
