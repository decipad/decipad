import { GraphqlContext, ID, Pad } from '@decipad/backendtypes';
import tables from '@decipad/tables';
import {
  create as createPad2,
  duplicate as duplicateSharedDoc,
  importNotebookContent,
  duplicateNotebookAttachments,
} from '@decipad/services/notebooks';
import { UserInputError } from 'apollo-server-lambda';
import { resource } from '@decipad/backend-resources';
import { isAuthenticatedAndAuthorized } from '../authorization';

const notebooks = resource('notebook');

export const duplicatePad = async (
  _: unknown,
  {
    id,
    targetWorkspace,
    document,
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

  const workspaceResource = `/workspaces/${workspaceId}`;
  const user = await isAuthenticatedAndAuthorized(
    workspaceResource,
    context,
    'WRITE'
  );

  const clonedPad = await createPad2(workspaceId, previousPad, user);

  const replaceList = await duplicateNotebookAttachments(
    previousPad.id,
    clonedPad.id
  );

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
