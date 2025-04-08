import tables from '@decipad/tables';
import { dataLakeId } from '../utils/dataLakeId';
import { availableConnections } from '../extract-load/availableConnections';
import { DataLakeDataConnection, DatalakeRecord } from '@decipad/backendtypes';
import {
  ExtractSourceDefinition,
  getExtractSourceDef,
} from '../extract-load/sources/getExtractSourceDef';
import { findExtractSource } from '../extract-load/findExtractSource';
import { airbyteClient } from '../extract-load/airByteClient';
import { AirbyteSyncStatus } from '../extract-load/types';
import { findConnection } from '../extract-load/findConnection';
import { fakeFullDatalakeRecord } from '../routes/fakeFullDatalakeRecord';

export type EnrichedDataLakeDataConnection = DataLakeDataConnection &
  ExtractSourceDefinition & {
    config?: object;
    syncStatus: AirbyteSyncStatus;
  };

const enrichConnection = async (
  workspaceId: string,
  connection: DataLakeDataConnection
): Promise<EnrichedDataLakeDataConnection | undefined> => {
  const sourceDef = getExtractSourceDef(connection.source);
  const extractSource = await findExtractSource(workspaceId, connection.source);
  const extractLoadConnection = await findConnection(
    workspaceId,
    connection.source
  );
  if (!extractLoadConnection) {
    return undefined;
  }
  const syncStatus = await airbyteClient().getSyncStatus(
    extractLoadConnection.connectionId
  );
  return {
    ...sourceDef,
    ...connection,
    config: extractSource?.connectionConfiguration,
    syncStatus,
  };
};

const enrichConnections = async (
  workspaceId: string,
  basicConnections: DataLakeDataConnection[]
): Promise<EnrichedDataLakeDataConnection[]> => {
  return Promise.all(
    basicConnections.map((c) => enrichConnection(workspaceId, c))
  ).then(
    (connections) =>
      connections.filter(Boolean) as EnrichedDataLakeDataConnection[]
  );
};

export interface GetDataLakeOptions {
  enrichConnections?: boolean;
}

export const getEnrichedDataLake = async (
  workspaceId: string,
  lake: DatalakeRecord,
  { enrichConnections: enrichConnectionsOption = true }: GetDataLakeOptions = {}
) => {
  const actualConnections = enrichConnectionsOption
    ? await enrichConnections(workspaceId, lake.connections ?? [])
    : lake.connections ?? [];
  return {
    state: lake.state,
    connections: actualConnections,
    availableConnections: availableConnections({
      exclude: actualConnections,
    }),
  };
};

export const getDataLake = async (
  workspaceId: string,
  options: GetDataLakeOptions = {}
) => {
  const overrideWorkspaceId = process.env.DATALAKE_OVERRIDE_DECI_WORKSPACE_ID;
  let lake: DatalakeRecord | undefined;
  const data = await tables();
  if (overrideWorkspaceId) {
    lake = fakeFullDatalakeRecord(overrideWorkspaceId);
  } else {
    lake = await data.datalakes.get({ id: dataLakeId(workspaceId) });
  }
  if (!lake) {
    return undefined;
  }
  if (lake.state === 'ready' && !lake.credentials && !overrideWorkspaceId) {
    lake = {
      ...lake,
      state: 'pending',
    };
    await data.datalakes.put(lake);
  }
  return getEnrichedDataLake(overrideWorkspaceId ?? workspaceId, lake, options);
};
