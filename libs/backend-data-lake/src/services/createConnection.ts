import tables from '@decipad/tables';
import { dataLakeId } from '../utils/dataLakeId';
import { badRequest, notFound } from '@hapi/boom';
import { getSource } from '../types';
import { ensureExtractSource } from '../extract-load/ensureExtractSource';
import { ensureLoadDestination } from '../extract-load/ensureLoadDestination';
import { ensureConnection } from '../extract-load/ensureConnection';

export const createConnection = async (
  workspaceId: string,
  _sourceType: string,
  configuration: object
) => {
  const sourceType = getSource(_sourceType);
  const data = await tables();
  const lake = await data.datalakes.get({ id: dataLakeId(workspaceId) });
  if (!lake) {
    throw notFound('Data lake not found');
  }
  if (lake.state !== 'ready') {
    throw badRequest('Data lake not ready');
  }
  const sourceId = await ensureExtractSource(
    workspaceId,
    sourceType,
    configuration
  );
  const destinationId = await ensureLoadDestination(workspaceId);
  return ensureConnection(workspaceId, sourceType, sourceId, destinationId);
};
