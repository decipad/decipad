import tables from '@decipad/tables';
import { notFound } from '@hapi/boom';

export const createDataLake = async ({
  workspaceId,
  name,
}: {
  workspaceId: string;
  name: string;
}) => {
  // check if the workspace exists
  const data = await tables();
  const workspace = await data.workspaces.get({ id: workspaceId });
  if (!workspace) {
    throw notFound('Workspace not found');
  }
};
