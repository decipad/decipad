import { testWithSandbox as test } from '@decipad/backend-test-sandbox';
import type { PadRecord, WorkspaceRecord } from '@decipad/backendtypes';
import { create } from '../../../libs/services/src/workspaces/create';
import { create as createNotebook } from '../../../libs/services/src/notebooks/create';
import { StorageTracker } from '../../../libs/services/src/resource-usage/storage';
import { notebookMaintenance } from '../../../libs/notebook-maintenance/src/index';
import { getDefined } from '@decipad/utils';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';
import * as Y from 'yjs';
import { applySlateOps } from '@decipad/slate-yjs';
import type {
  ImageElement,
  TabElement,
  TitleElement,
} from '@decipad/editor-types';

jest.retryTimes(0);

const storage = new StorageTracker();

test('Storage Usage', (ctx) => {
  let workspace: WorkspaceRecord;
  let pad: PadRecord;

  beforeAll(async () => {
    const user = await ctx.auth();

    workspace = await create({ name: 'Workspace 1' }, getDefined(user.user));

    expect(workspace).toMatchObject({ name: 'Workspace 1' });

    pad = await createNotebook(workspace.id, { name: 'Test notebook' });
    expect(pad).toMatchObject({ name: 'Test notebook' });

    const data = await tables();
    const doc = new Y.Doc();
    const sharedType = doc.getArray();

    applySlateOps(
      sharedType as any,
      [
        {
          type: 'insert_node',
          path: [0],
          node: {
            id: '1',
            type: 'title',
            children: [{ text: 'title' }],
          } satisfies TitleElement,
        },
        {
          type: 'insert_node',
          path: [1],
          node: {
            id: '2',
            type: 'tab',
            name: 'my_tab',
            children: [],
          } satisfies TabElement,
        },
      ],
      'origin'
    );

    const updateBuffer = Y.encodeStateAsUpdate(doc);

    await data.docsyncupdates.put({
      id: `/pads/${pad.id}`,
      seq: 'abcabc',
      data: Buffer.from(updateBuffer).toString('base64'),
    });
  });

  it('returns 0 with on usage', async () => {
    await expect(storage.getUsage(workspace.id)).resolves.toBe(0);
  });

  it('returns correct storage when pad has been attached to', async () => {
    const data = await tables();

    await data.fileattachments.create({
      filesize: 1000,
      user_id: 'user_id',
      resource_uri: `/pads/${pad.id}`,
      user_filename: 'my_file',
      filename: 'my_file',
      filetype: 'csv',
      id: nanoid(),
    });

    await expect(storage.getUsage(workspace.id)).resolves.toBe(
      1000 / 1_000_000
    );
  });

  it('removes storage using notebook maintenance (file attachment is not attached to notebook content)', async () => {
    await notebookMaintenance(`/pads/${pad.id}`);

    await expect(storage.getUsage(workspace.id)).resolves.toBe(0);
  });

  it('doesnt remove storage if file attachment is attached to content', async () => {
    const data = await tables();
    const id = nanoid();

    await data.fileattachments.create({
      filesize: 5000,
      user_id: 'user_id',
      resource_uri: `/pads/${pad.id}`,
      user_filename: 'my_image',
      filename: 'my_image',
      filetype: 'png',
      id,
    });

    const doc = new Y.Doc();
    const sharedType = doc.getArray();

    applySlateOps(
      sharedType as any,
      [
        {
          type: 'insert_node',
          path: [0],
          node: {
            id: '1',
            type: 'title',
            children: [{ text: 'title' }],
          } satisfies TitleElement,
        },
        {
          type: 'insert_node',
          path: [1],
          node: {
            id: '2',
            type: 'tab',
            name: 'my_tab',
            children: [],
          } satisfies TabElement,
        },
      ],
      'origin'
    );

    applySlateOps(
      sharedType as any,
      [
        {
          type: 'insert_node',
          path: [1, 0],
          node: {
            type: 'img',
            url: `http://localhost:3000/pad/123123/attachment/${id}`,
            id: '3',
            children: [{ text: '' }],
          } satisfies ImageElement,
        },
      ],
      'origin'
    );

    const updateBuffer = Y.encodeStateAsUpdate(doc);

    await data.docsyncupdates.put({
      id: `/pads/${pad.id}`,
      seq: 'abcabc',
      data: Buffer.from(updateBuffer).toString('base64'),
    });

    await expect(storage.getUsage(workspace.id)).resolves.toBe(
      5000 / 1_000_000
    );

    await notebookMaintenance(`/pads/${pad.id}`);

    await expect(storage.getUsage(workspace.id)).resolves.toBe(
      5000 / 1_000_000
    );
  });
});
