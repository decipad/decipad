/* eslint-disable no-console */
/* eslint-disable jest/no-done-callback */
/* eslint-disable jest/expect-expect */
import waitForExpect from 'wait-for-expect';
import { createEditor } from 'slate';
import fetch from 'jest-fetch-mock';
import { Pad } from '@decipad/backendtypes';
import { timeout } from '@decipad/utils';
import { testWithSandbox as test } from '../../backend-test-sandbox/src';
import { randomChangesToEditors } from './utils/random-changes';
import { clone } from './utils/clone';
import { withDocSync, DocSyncEditor } from '.';

waitForExpect.defaults.interval = 500;
const replicaCount = 3;
const randomChangeCountPerReplica = 50;

test('sync many', (ctx) => {
  console.log('sync many 1');
  const editors: DocSyncEditor[] = [];
  let pad: Pad;

  beforeAll(async () => {
    console.log('sync many 2');
    fetch.disableMocks();
    const authRes = await ctx.auth();
    const client = ctx.graphql.withAuth(authRes);
    const workspace = (
      await client.mutate({
        mutation: ctx.gql`
          mutation {
            createWorkspace(workspace: { name: "Workspace 1" }) {
              id
              name
            }
          }
        `,
      })
    ).data.createWorkspace;

    console.log('sync many 3');

    pad = (
      await client.mutate({
        mutation: ctx.gql`
          mutation {
            createPad(
              workspaceId: "${workspace.id}"
              pad: { name: "Pad 1" }
            ) {
              id
              name
              workspace {
                id
                name
              }
            }
          }
        `,
      })
    ).data.createPad;

    console.log('sync many 4');
  });

  afterAll(async () => {
    for (const editor of editors) {
      editor.destroy();
    }
    await timeout(1000);
  });

  it('all editors connect', async () => {
    console.log('sync many 5');
    const auth = await ctx.auth();
    fetch.enableMocks();
    fetch.mockResponse(auth.token);

    for (let i = 0; i < replicaCount; i += 1) {
      const editor = withDocSync(createEditor(), pad.id, {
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
    console.log('sync many 6');
  });

  // eslint-disable-next-line jest/no-disabled-tests
  it.skip('makes random changes to the editors and pad contents converge', async () => {
    console.log('sync many 7');
    expect(editors.length).toBeGreaterThan(0);
    await randomChangesToEditors(editors, randomChangeCountPerReplica);

    console.log('sync many 8');

    await waitForExpect(async () => {
      const expectedContents = clone(editors[0].children);
      expect(editors.length).toBe(replicaCount);
      for (const editor2 of editors.slice(1)) {
        expect(editor2.children).toMatchObject(expectedContents);
      }
    }, 50000);
    console.log('sync many 9');
    expect(editors[0].children.length).toBeGreaterThan(0);
    console.log('sync many 10');
  }, 60000);
});
