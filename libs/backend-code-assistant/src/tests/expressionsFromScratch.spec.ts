import { Document } from '@decipad/editor-types';
import { codeAssistant } from '../codeAssistant';
import noCodeDoc from './__fixtures__/no-code.json';
import doc from './__fixtures__/simple-code-lines.json';
import { setupTest } from './_setupTest';
import { testWithSandbox as test } from '../../../backend-test-sandbox/src';

test('code from scratch assistant', (ctx) => {
  setupTest(ctx, doc as Document);
  it('works for doing a simple calculation', async () => {
    expect(
      await codeAssistant({
        notebook: noCodeDoc as Document,
        prompt:
          'Calculate the cosine of a given angle. The angle is in a variable named `Angle`.',
      })
    ).toContain('cos(Angle)');
    // TODO: improve this match
  }, 120000);
});
