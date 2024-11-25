import tables from '@decipad/tables';
import { dataLakeId } from '../utils/dataLakeId';
import { availableConnections } from '../extract-load/availableConnections';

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
    connections: lake.connections,
    availableConnections: availableConnections({ exclude: lake.connections }),
  };
};
