import { Document } from '@decipad/editor-types';
import { codeAssistant } from '../codeAssistant';
import simplest from './__fixtures__/simplest.json';

describe('code assistant', () => {
  it('works for doing a simple calculation', async () => {
    expect(
      await codeAssistant({
        notebook: simplest as Document,
        prompt: 'Calculate the cosine of a given angle',
      })
    ).toMatchInlineSnapshot(`undefined`);
  });
});
