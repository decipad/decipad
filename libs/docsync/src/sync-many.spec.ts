/* eslint-disable jest/no-done-callback */
/* eslint-disable jest/expect-expect */
import { nanoid } from 'nanoid';
import waitForExpect from 'wait-for-expect';
import { createEditor } from 'slate';
import fetch from 'jest-fetch-mock';
import { testWithSandbox as test } from '../../backend-test-sandbox/src';
import { randomChangesToEditors } from './utils/random-changes';
import { clone } from './utils/clone';
import { withDocSync, DocSyncEditor } from '.';

waitForExpect.defaults.interval = 500;
const replicaCount = 3;
const randomChangeCountPerReplica = 100;

test('sync many', (ctx) => {
  const editors: DocSyncEditor[] = [];

  const docId = nanoid();

  afterAll(() => {
    for (const editor of editors) {
      editor.destroy();
    }
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  it('all editors connect', async () => {
    const auth = await ctx.auth();
    fetch.mockResponse(auth.token);

    for (let i = 0; i < replicaCount; i += 1) {
      const editor = withDocSync(createEditor(), docId, {
        connectBc: false,
      });
      editors.push(editor);
    }

    await Promise.all(
      editors.map(
        (editor) =>
          new Promise<void>((resolve) => {
            editor.onConnected(resolve);
          })
      )
    );
  });

  it('makes random changes to the editors and pad contents converge', async () => {
    expect(editors.length).toBeGreaterThan(0);
    await randomChangesToEditors(editors, randomChangeCountPerReplica);

    await waitForExpect(async () => {
      const expectedContents = clone(editors[0].children);
      expect(editors.length).toBe(replicaCount);
      for (const editor2 of editors.slice(1)) {
        expect(editor2.children).toMatchObject(expectedContents);
      }
    }, 10000);
    expect(editors[0].children.length).toBeGreaterThan(0);
  }, 20000);
});
