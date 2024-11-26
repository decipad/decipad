import { DataSource } from '../types';
import { airbyteClient } from './airByteClient';
import { getConnectionDef } from './sources/getConnectionDef';

const findConnection = async (expectedConnectionName: string) => {
  const client = airbyteClient();
  let finished = false;
  let offset = 0;
  while (!finished) {
    // eslint-disable-next-line no-await-in-loop
    const connections = await client.listConnections(offset, 100);
    const source = connections.find((s) => s.name === expectedConnectionName);
    if (source) {
      return source;
    }
    if (connections.length === 0 || connections.length !== 100) {
      finished = true;
      break;
    }
    offset += 100;
  }
  return undefined;
};

const createConnection = async (
  sourceType: DataSource,
  expectedConnectionName: string,
  sourceId: string,
  destinationId: string
) => {
  const client = airbyteClient();
  return client.createConnection({
    name: expectedConnectionName,
    sourceId,
    destinationId,
    status: 'active',
    ...getConnectionDef(sourceType),
  });
};

export const ensureConnection = async (
  workspaceId: string,
  sourceType: DataSource,
  sourceId: string,
  sourceName: string,
  destinationId: string
) => {
  const expectedConnectionName = `c_${workspaceId}_${sourceName}`;
  let connection = await findConnection(expectedConnectionName);
  if (!connection) {
    connection = await createConnection(
      sourceType,
      expectedConnectionName,
      sourceId,
      destinationId
    );
  }

  return connection;
};
