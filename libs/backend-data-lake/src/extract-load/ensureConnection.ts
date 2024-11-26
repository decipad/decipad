import { airbyteClient } from './airByteClient';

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
  expectedConnectionName: string,
  sourceId: string,
  destinationId: string
) => {
  const client = airbyteClient();
  return client.createConnection({
    name: expectedConnectionName,
    sourceId,
    destinationId,
  });
};

export const ensureConnection = async (
  workspaceId: string,
  sourceId: string,
  sourceName: string,
  destinationId: string
) => {
  const expectedConnectionName = `c_${workspaceId}_${sourceName}`;
  let connection = await findConnection(expectedConnectionName);
  if (!connection) {
    connection = await createConnection(
      expectedConnectionName,
      sourceId,
      destinationId
    );
  }

  return connection;
};
