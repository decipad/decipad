import tables from '@decipad/tables';
import { dataLakeId } from '../utils/dataLakeId';
import { availableConnections } from '../extract-load/availableConnections';
import { DataLakeDataConnection } from '@decipad/backendtypes';
import {
  ExtractSourceDefinition,
  getExtractSourceDef,
} from '../extract-load/sources/getExtractSourceDef';
import { findExtractSource } from '../extract-load/findExtractSource';

export type EnrichedDataLakeDataConnection = DataLakeDataConnection &
  ExtractSourceDefinition & {
    config?: object;
  };

const enrichConnection = async (
  workspaceId: string,
  connection: DataLakeDataConnection
): Promise<EnrichedDataLakeDataConnection> => {
  const sourceDef = getExtractSourceDef(connection.source);
  const extractSource = await findExtractSource(workspaceId, connection.source);
  return {
    ...sourceDef,
    ...connection,
    config: extractSource?.connectionConfiguration,
  };
};

const enrichConnections = async (
  workspaceId: string,
  connections: DataLakeDataConnection[]
): Promise<EnrichedDataLakeDataConnection[]> => {
  return Promise.all(connections.map((c) => enrichConnection(workspaceId, c)));
};

export const getDataLake = async (workspaceId: string) => {
  const data = await tables();
  let lake = await data.datalakes.get({ id: dataLakeId(workspaceId) });
  if (!lake) {
    return undefined;
  }
  if (lake.state === 'ready' && !lake.credentials) {
    lake = {
      ...lake,
      state: 'pending',
    };
    await data.datalakes.put(lake);
  }
  return {
    state: lake.state,
    connections: await enrichConnections(workspaceId, lake.connections ?? []),
    availableConnections: availableConnections({ exclude: lake.connections }),
  };
};
