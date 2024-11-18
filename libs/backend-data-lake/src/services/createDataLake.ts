import tables from '@decipad/tables';
import { notFound } from '@hapi/boom';
import { dataLakeId } from '../utils/dataLakeId';

export const createDataLake = async ({
  workspaceId,
}: {
  workspaceId: string;
}) => {
  // check if the workspace exists
  const data = await tables();
  const workspace = await data.workspaces.get({ id: workspaceId });
  if (!workspace) {
    throw notFound('Workspace not found');
  }

  // create the data lake
  await data.datalakes.put({
    id: dataLakeId(workspaceId),
    state: 'pending',
  });
};
