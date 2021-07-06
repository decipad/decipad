/* eslint-env jest */

import FormData from 'form-data';
import { createReadStream } from 'fs';
import { join } from 'path';
import test from './utils/test-with-sandbox';
import { withAuth, withoutAuth, gql } from './utils/call-graphql';
import auth from './utils/auth';
import { timeout } from './utils/timeout';

test('attach files', () => {
  let workspace: Workspace;
  let pad: Pad;
  let fileName: string | undefined;

  beforeAll(async () => {
    const client = withAuth(await auth());
    workspace = (
      await client.mutate({
        mutation: gql`
          mutation {
            createWorkspace(workspace: { name: "Workspace 1" }) {
              id
              name
            }
          }
        `,
      })
    ).data.createWorkspace;

    expect(workspace).toMatchObject({ name: 'Workspace 1' });
  });

  beforeAll(async () => {
    const client = withAuth(await auth());
    pad = (
      await client.mutate({
        mutation: gql`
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

    expect(pad).toMatchObject({
      name: 'Pad 1',
      workspace,
    });

    await timeout(2000);
  });

  it('an unauthenticated user cannot upload an attachment', () => {
    const client = withoutAuth();

    expect(
      client.query({
        query: gql`
        query {
          getCreateAttachmentForm(padId: "${pad.id}", fileName: "filename", fileType: "text/csv") {
            url
            fields {
              key
              value
            }
          }
        }
      `,
      })
    ).rejects.toThrow('Forbidden');
  });

  it('authenticated user can upload an attachment', (done) => {
    (async () => {
      const client = withAuth(await auth());

      const formData = (
        await client.query({
          query: gql`
        query {
          getCreateAttachmentForm(padId: "${pad.id}", fileName: "filename", fileType: "text/csv") {
            url
            fileName
            fileType
            fields {
              key
              value
            }
          }
        }
      `,
        })
      ).data.getCreateAttachmentForm;

      fileName = formData.fileName;
      expect(fileName).toBeDefined();

      const form = new FormData();
      for (const { key, value } of formData.fields) {
        form.append(key, value);
      }
      form.append(
        'file',
        createReadStream(join(__dirname, 'data', 'test1.csv'))
      );

      form.submit(formData.url, (err, res) => {
        if (err) {
          return done(err);
        }
        expect(res.statusCode).toBeGreaterThanOrEqual(200);
        expect(res.statusCode).toBeLessThan(300);
        res.once('end', () => done());
        res.resume();
      });
    })();
  });

  it.todo('other user cannot access attachment contents');
  it.todo('same user cannot access attachment contents');
  it.todo('sharing attachment with user...');
});
