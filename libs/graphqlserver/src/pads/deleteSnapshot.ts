import { resource } from '@decipad/backend-resources';
import { GraphqlContext, ID } from '@decipad/backendtypes';
import tables from '@decipad/tables';
import Boom from '@hapi/boom';

const notebooks = resource('notebook');

export const deleteSnapshot = async (
  _: unknown,
  {
    snapshotId,
    notebookId,
  }: {
    snapshotId: ID;
    notebookId: ID;
  },
  context: GraphqlContext
): Promise<boolean> => {
  const data = await tables();

  const notebook = await data.pads.get({ id: notebookId });

  if (!notebook) {
    throw Boom.notFound();
  }

  await notebooks.expectAuthorizedForGraphql({
    context,
    recordId: notebookId,
    minimumPermissionType: 'WRITE',
  });

  const snapshot = await data.docsyncsnapshots.get({ id: snapshotId });

  if (!snapshot) {
    throw Boom.notFound();
  }

  await data.docsyncsnapshots.delete({ id: snapshotId });

  return true;
};
