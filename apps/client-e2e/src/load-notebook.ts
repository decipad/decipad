import { User, WorkspaceRecord } from '@decipad/backendtypes';
import { nanoid } from 'nanoid';
import { pads, tables } from '@decipad/services';
import {
  setUp,
  navigateToNotebook,
  waitForEditorToLoad,
} from './page-utils/Pad';
import docUpdateData from './__fixtures__/notebook-encoded-update.json';

describe('load notebook', () => {
  const notebookId = nanoid();
  let user: User;
  let workspace: WorkspaceRecord;

  beforeAll(async () => {
    const userCreationResult = await setUp({
      createAndNavigateToNewPad: false,
    });
    user = userCreationResult.user;
    [workspace] = userCreationResult.workspaces;
  });

  beforeAll(async () => {
    const data = await tables();
    await data.docsyncupdates.put({
      id: `/pads/${notebookId}`,
      seq: `${Date.now()}:${nanoid()}`,
      data: docUpdateData,
    });

    await pads.create(workspace.id, { name: 'test pad' }, user);
  });

  it('navigates to notebook', async () => {
    await navigateToNotebook(workspace.id, notebookId);
    await page.pause();
    await waitForEditorToLoad();
    const [h1] = await page.$$('[contenteditable] h1');
    expect(await h1.textContent()).toBe('hey');
  });
});
