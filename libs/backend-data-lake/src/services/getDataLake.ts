import tables from '@decipad/tables';
import { dataLakeId } from '../utils/dataLakeId';
import { DatalakeRecord } from '@decipad/backendtypes';
import { possibleConnections } from '../extract-load/possibleConnections';

export const getDataLake = async (workspaceId: string) => {
  const data = await tables();
  const lake = await data.datalakes.get({ id: dataLakeId(workspaceId) });
  if (!lake) {
    return undefined;
  }
  if (lake.state === 'ready' && !lake.credentials) {
    const newDataLakeRecord: DatalakeRecord = {
      ...lake,
      state: 'pending',
    };
    await data.datalakes.put(newDataLakeRecord);
    return newDataLakeRecord;
  }
  return {
    state: lake.state,
    connections: lake.connections,
    possibleConnections: possibleConnections({ exclude: lake.connections }),
  };
};
