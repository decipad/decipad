import { Pad, User, WorkspaceRecord } from '@decipad/backendtypes';
import {
  setUp,
  navigateToNotebook,
  waitForEditorToLoad,
  createPadFromUpdates,
  getPadName,
  getPadContent,
} from './page-utils/Pad';
import docUpdateData from './__fixtures__/001-notebook-encoded-update.json';
import docRenderedData from './__fixtures__/001-notebook-rendered.json';

describe('load notebook', () => {
  let user: User;
  let workspace: WorkspaceRecord;
  let notebook: Pad;

  beforeAll(async () => {
    const userCreationResult = await setUp({
      createAndNavigateToNewPad: false,
    });
    user = userCreationResult.user;
    [workspace] = userCreationResult.workspaces;
  });

  beforeAll(async () => {
    notebook = await createPadFromUpdates([docUpdateData], user, workspace);
  });

  it('navigates to notebook and loads it', async () => {
    await navigateToNotebook(workspace.id, notebook.id);
    await waitForEditorToLoad();
    expect(await getPadName()).toBe(
      'Negotiating your VC first priced round as a founder'
    );

    expect(await getPadContent()).toMatchObject(docRenderedData);
  });
});
