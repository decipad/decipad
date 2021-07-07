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
  let fileHandle: string | undefined;
  let attachment: Attachment | undefined;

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

  it('an unauthenticated user cannot upload an attachment', async () => {
    const client = withoutAuth();

    await expect(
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
            handle
            fields {
              key
              value
            }
          }
        }
      `,
        })
      ).data.getCreateAttachmentForm;

      fileHandle = formData.handle;
      expect(fileHandle).toBeDefined();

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

  it('same user can add attachment to pad', async () => {
    const client = withAuth(await auth());

    attachment = (
      await client.mutate({
        mutation: gql`
        mutation {
          attachFileToPad(handle: "${fileHandle}") {
            id
            fileName
            fileType
            fileSize
            uploadedBy {
              id
            }
            pad {
              id
            }
          }
        }
      `,
      })
    ).data.attachFileToPad;

    expect(attachment).toMatchObject({
      fileName: 'filename',
      fileType: 'text/csv',
    });

    expect(attachment!.fileSize).toBe(244);
    expect(attachment!.uploadedBy).toMatchObject({ id: 'test user id 1' });
    expect(attachment!.pad).toMatchObject({ id: pad.id });
  });

  it.skip('other user cannot access attachment contents', async () => {
    // const client = withAuth(await auth('test user id 2'));
    // const formData = (
    //   await client.query({
    //     query: gql`
    //   query {
    //     getAttachment(padId: "${pad.id}", fileName: "filename", fileType: "text/csv") {
    //       url
    //       fileName
    //       fileType
    //       fields {
    //         key
    //         value
    //       }
    //     }
    //   }
    // `,
    //   })
    // ).data.getCreateAttachmentForm;
  });

  it.todo('same user can access attachment contents');
  it.todo('sharing attachment with user...');
});
