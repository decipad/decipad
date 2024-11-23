import tables from '@decipad/tables';
import { dataLakeId } from '../utils/dataLakeId';
import { badRequest, notFound } from '@hapi/boom';
import { ensureExtractSource } from '../extract-load/ensureExtractSource';
import { getSource } from '../types';

export const createConnection = async (
  workspaceId: string,
  source: string,
  credentials: unknown
) => {
  const data = await tables();
  const lake = await data.datalakes.get({ id: dataLakeId(workspaceId) });
  if (!lake) {
    throw notFound('Data lake not found');
  }
  if (lake.state !== 'ready') {
    throw badRequest('Data lake not ready');
  }
  const sourceId = await ensureExtractSource(workspaceId, getSource(source));
  const destinationId = await ensureLoadDestination(workspaceId);
  await ensureConnection(workspaceId, sourceId, destinationId);
};
