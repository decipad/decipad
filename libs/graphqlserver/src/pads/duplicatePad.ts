import { GraphqlContext, ID, Pad } from '@decipad/backendtypes';
import tables from '@decipad/tables';
import {
  create as createPad2,
  duplicate as duplicateSharedDoc,
  importNotebookContent,
  duplicateNotebookAttachments,
  snapshot,
} from '@decipad/services/notebooks';
import { UserInputError, ForbiddenError } from 'apollo-server-lambda';
import { resource } from '@decipad/backend-resources';

const notebooks = resource('notebook');
const workspaces = resource('workspace');

export const duplicatePad = async (
  _: unknown,
  {
    id,
    targetWorkspace,
    document: _document,
  }: { id: ID; targetWorkspace?: string; document?: string },
  context: GraphqlContext
): Promise<Pad> => {
  const data = await tables();
  const previousPad = await data.pads.get({ id });

  if (!previousPad) {
    throw new UserInputError('No such pad');
  }

  await notebooks.expectAuthorizedForGraphql({
    context,
    recordId: id,
    minimumPermissionType: 'READ',
  });

  const newName =
    targetWorkspace === previousPad.workspace_id
      ? `Copy of ${previousPad.name}`
      : previousPad.name;

  previousPad.name = newName;
  previousPad.isPublic = false;

  const workspaceId = targetWorkspace || previousPad.workspace_id;

  const { user } = await workspaces.expectAuthorizedForGraphql({
    context,
    recordId: workspaceId,
    minimumPermissionType: 'WRITE',
  });
  if (!user) {
    throw new ForbiddenError('not authenticated');
  }

  const clonedPad = await createPad2(workspaceId, previousPad, user);

  const replaceList = await duplicateNotebookAttachments(
    previousPad.id,
    clonedPad.id
  );

  const document =
    _document != null ? _document : JSON.stringify((await snapshot(id)).value);

  if (document) {
    return importNotebookContent({
      workspaceId,
      source: document,
      user,
      pad: clonedPad,
      replaceList,
    });
  }
  await duplicateSharedDoc(id, clonedPad.id, previousPad.name);
  return clonedPad;
};
