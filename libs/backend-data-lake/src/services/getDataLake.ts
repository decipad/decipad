import tables from '@decipad/tables';
import { dataLakeId } from '../utils/dataLakeId';

export const getDataLake = async (workspaceId: string) => {
  const data = await tables();
  const lake = await data.datalakes.get({ id: dataLakeId(workspaceId) });
  if (!lake) {
    return undefined;
  }
  return {
    state: lake.state,
  };
};
