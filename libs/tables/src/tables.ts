/* eslint-disable no-underscore-dangle */
/* eslint-disable-next-line import/no-extraneous-dependencies */
import arc from '@architect/functions';
import type { DataTables } from '@decipad/backendtypes';
import { tablesProp } from './table';
import { Arc, ArcServices } from './types';

let tablesPromise: Promise<DataTables>;

export const internalTables = async (): Promise<DataTables> => {
  const [services, _tables] = await Promise.all([
    (arc as Arc).services(),
    arc.tables(),
  ]);
  const tables = _tables as unknown as DataTables;

  const handler: ProxyHandler<DataTables> = {
    get(tables, prop) {
      return tablesProp(
        tables,
        services as ArcServices,
        prop as keyof DataTables
      );
    },
  };

  return new Proxy<DataTables>(tables, handler);
};

export const tables = (): Promise<DataTables> => {
  if (!tablesPromise) {
    tablesPromise = internalTables();
  }
  return tablesPromise;
};
