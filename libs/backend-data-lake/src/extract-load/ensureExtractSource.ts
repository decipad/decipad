import { DataSource } from '../types';
import { airbyteClient } from './airByteClient';
import { getExtractSourceDef } from './sources/getExtractSourceDef';

const findExtractSource = async (expectedSourceName: string) => {
  const client = airbyteClient();
  let finished = false;
  let offset = 0;
  while (!finished) {
    // eslint-disable-next-line no-await-in-loop
    const sources = await client.listSources(offset, 100);
    console.warn('sources', sources);
    if (sources.length === 0 || sources.length < 100) {
      finished = true;
      break;
    }
    const source = sources.find((s) => s.name === expectedSourceName);
    if (source) {
      return source.sourceId;
    }
    offset += 100;
  }
  return undefined;
};

const createExtractSource = async (
  expectedSourceName: string,
  sourceType: DataSource,
  configuration: object
): Promise<string> => {
  const client = airbyteClient();
  const sourceDef = getExtractSourceDef(sourceType);
  const source = await client.createSource({
    sourceType: sourceDef.sourceType,
    name: expectedSourceName,
    configuration,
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
