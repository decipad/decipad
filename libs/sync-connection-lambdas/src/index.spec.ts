/* eslint-disable jest/expect-expect */
/* eslint-disable jest/no-done-callback */
/* eslint-env jest */
import path from 'path';
import { Doc as YDoc } from 'yjs';
import { Workspace, Pad } from '@decipad/backendtypes';
import { WebsocketProvider, WSStatus } from '../../y-websocket/src';
import { testWithSandbox as test } from '../../backend-test-sandbox/src';
import { timeout } from '../../utils/src';

process.env.DECI_ENV_CONFIG_FILE_PATH = path.join(
  __dirname,
  '..',
  '.testing.env'
);
process.env.DECI_SANDBOX_LOCK_FILE_PATH = path.join(
  __dirname,
  '..',
  '.sandboxlock'
);

test('connection', (ctx) => {
  const { test: it } = ctx;

  let workspace: Workspace;
  let pad: Pad;
  let doc: YDoc;
  let provider: WebsocketProvider;

  beforeAll(async () => {
    const authRes = await ctx.auth();
    const client = ctx.graphql.withAuth(authRes);
    workspace = (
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
  });

  afterAll(() => {
    provider?.destroy();
  });

  it('can connect', async () => {
    const user = await ctx.auth();
    await new Promise<void>((resolve) => {
      doc = new YDoc();
      provider = new WebsocketProvider(ctx.websocketURL(pad.id), doc, {
        protocol: user.token,
      });
      provider.once('status', (status: WSStatus) => {
        expect(status).toMatchObject({
          status: 'connected',
        });
        resolve();
      });
    });
  });

  it('can wait a bit', async () => {
    await timeout(3000);
  });

  it('can disconnect', async () => {
    return new Promise<void>((resolve) => {
      provider.once('status', (status: WSStatus) => {
        expect(status).toMatchObject({
          status: 'disconnected',
        });
        resolve();
      });

      provider.destroy();
    });
  });
});
