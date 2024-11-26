import { getDefined } from '@decipad/utils';
import { DataSource } from '../types';
import { airbyteClient } from './airByteClient';

const findExtractSource = async (expectedSourceName: string) => {
  const client = airbyteClient();
  let finished = false;
  let offset = 0;
  while (!finished) {
    // eslint-disable-next-line no-await-in-loop
    const sources = await client.listSources(offset, 100);
    console.warn('sources', sources);
    const source = sources.find((s) => s.name === expectedSourceName);
    if (source) {
      return source.sourceId;
    }
    if (sources.length === 0 || sources.length !== 100) {
      finished = true;
      break;
    }
    offset += 100;
  }
  return undefined;
};

const findExtractSourceDefinition = async (sourceType: DataSource) => {
  const client = airbyteClient();
  let finished = false;
  let offset = 0;

  while (!finished) {
    // eslint-disable-next-line no-await-in-loop
    const sourceDefs = await client.listSourceDefinitions(offset, 100);
    console.warn(
      'sourceDefs',
      sourceDefs.filter((d) => d.name.toLowerCase().startsWith(sourceType))
    );
    const sourceDef = sourceDefs.find(
      (d) => d.name.toLowerCase() === sourceType
    );
    if (sourceDef) {
      return sourceDef.sourceDefinitionId;
    }
    if (sourceDefs.length === 0 || sourceDefs.length !== 100) {
      finished = true;
      break;
    }
    offset += 100;
  }
  return undefined;
};

const createExtractSource = async (
  expectedSourceName: string,
  sourceType: DataSource,
  connectionConfiguration: object
): Promise<string> => {
  const client = airbyteClient();
  const source = await client.createSource({
    workspaceId: client.getWorkspaceId(),
    sourceDefinitionId: getDefined(
      await findExtractSourceDefinition(sourceType),
      `Could not find source definition for source of type ${sourceType}`
    ),
    name: expectedSourceName,
    connectionConfiguration,
  });
  return source.sourceId;
};

export const ensureExtractSource = async (
  workspaceId: string,
  sourceType: DataSource,
  configuration: object
): Promise<string> => {
  // check if source exists
  // if not, create it
  const expectedSourceName = `s_${workspaceId}_${sourceType}`;
  const sourceId = await findExtractSource(expectedSourceName);
  if (sourceId) {
    return sourceId;
  }
  // create source
  return createExtractSource(expectedSourceName, sourceType, configuration);
};
