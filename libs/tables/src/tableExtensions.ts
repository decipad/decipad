/* eslint-disable-next-line import/no-extraneous-dependencies */
import arc from '@architect/functions';
import { DynamoDBDocument } from '@aws-sdk/lib-dynamodb';
import type {
  ConcreteDataTable,
  ConcreteRecord,
  DataTable,
  DataTables,
  EnhancedDataTable,
  TableName,
  TableRecordIdentifier,
  VersionedDataTable,
  VersionedTableRecord,
} from '@decipad/backendtypes';
import { type WithLockUserFunction } from '@decipad/dynamodb-lock';
import { withLock } from '../../dynamodb-lock/src/dynamodb-lock';
import { unique } from '@decipad/utils';
import assert from 'assert';
import { timestamp } from './timestamp';
import { debug } from './debug';
import { batchDelete } from './batchDelete';
import { ArcServices } from './types';

const OBSERVED = Symbol('observed');

type Observed = {
  [OBSERVED]?: boolean;
};

export function observe(dataTables: DataTables, tableName: keyof DataTables) {
  const table = dataTables[tableName] as ConcreteDataTable;
  if (!table) {
    throw new Error(`No table named ${tableName}`);
  }
  if ((table as Observed)[OBSERVED]) {
    return;
  }

  let putCache: ReturnType<typeof putReplacer>;
  let deleteCache: ReturnType<typeof deleteReplacer>;
  let getCache: ConcreteDataTable['get'];

  Object.assign(table, {
    [OBSERVED]: true,
    get put() {
      if (!putCache) {
        putCache = putReplacer(table, tableName, table.put);
      }
      return putCache;
    },
    get delete() {
      if (!deleteCache) {
        deleteCache = deleteReplacer(table, tableName, table.delete);
      }
      return deleteCache;
    },
    get get() {
      if (!getCache) {
        const originalGet = table.get;
        getCache = async (...args) => {
          debug('tables.%s.get(%j)', tableName, args);
          return originalGet.apply(table, args);
        };
      }
      return getCache;
    },
  });
}

function randomPublish(eventProbability: number): boolean {
  return Math.random() <= eventProbability;
}

export function putReplacer<T extends ConcreteRecord>(
  table: DataTable<T>,
  tableName: keyof DataTables,
  method: (doc: T) => Promise<void>
): (doc: T, eventProbability?: boolean | number) => Promise<void> {
  return async function replacePut(args: T, eventProbability = false) {
    debug(
      'tables.%s.put(%j, eventProbability=%j)',
      tableName,
      args,
      eventProbability
    );
    const ret = method.call(table, args);

    const publishEvent =
      (tableName !== 'docsyncupdates' ||
        !process.env.DECI_NO_DOCSYNC_UPDATE_CHANGES) &&
      (typeof eventProbability === 'boolean'
        ? eventProbability
        : randomPublish(eventProbability));

    if (publishEvent) {
      const event = {
        name: `${tableName}-changes`,
        payload: {
          table: tableName,
          action: 'put',
          args,
        },
      };
      debug('tables.%s: publishing event `%j`', event);
      await arc.queues.publish(event);
      debug('tables.%s: published`', event);
    } else {
      debug('tables.%s: NOT publishing event', tableName);
    }

    return ret;
  };
}

export function deleteReplacer<T extends ConcreteRecord>(
  table: DataTable<T>,
  tableName: keyof DataTables,
  method: (id: TableRecordIdentifier) => Promise<void>
): (id: TableRecordIdentifier, noEvents: boolean) => Promise<void> {
  return async function replaceDelete(
    args: TableRecordIdentifier,
    noEvents = false
  ) {
    await method.call(table, args);

    if (!noEvents) {
      await arc.queues.publish({
        name: `${tableName}-changes`,
        payload: {
          table: tableName,
          action: 'delete',
          args,
          recordBeforeDelete: await table.get({ id: args.id }),
        },
      });
    }
  };
}

export function enhance(
  dataTables: DataTables,
  tableName: TableName,
  db: DynamoDBDocument,
  services: ArcServices
): EnhancedDataTable<any> {
  const table = dataTables[
    tableName as keyof DataTables
  ] as unknown as EnhancedDataTable<any>;
  if (!table) {
    throw new Error(`No table named ${tableName}`);
  }
  const realTableName = services.tables[tableName];
  if (!realTableName) {
    throw new Error(`could not find real table name for table ${tableName}`);
  }

  if (typeof (table as unknown as DataTable<any>).create === 'function') {
    return table;
  }

  let createCache: EnhancedDataTable<any>['create'];
  let batchGetCache: EnhancedDataTable<any>['batchGet'];
  let batchDeleteCache: EnhancedDataTable<any>['batchDelete'];

  Object.assign(table, {
    get create() {
      if (!createCache) {
        createCache = async (doc: any, noEvents = false) => {
          if (!doc.createdAt) {
            /* eslint-disable-next-line no-param-reassign */
            doc.createdAt = timestamp();
          }
          return table.put(doc, noEvents);
        };
      }
      return createCache;
    },
    get batchGet() {
      if (!batchGetCache) {
        batchGetCache = async (ids: string[]) => {
          debug(`${tableName}:batchGet`, ids);
          const uniqueIds = unique(ids);
          if (uniqueIds.length < 1) {
            return [];
          }
          const query = {
            RequestItems: {
              [realTableName]: { Keys: uniqueIds.map((id) => ({ id })) },
            },
          };
          return db
            .batchGet(query)
            .then((data) => data.Responses?.[realTableName] ?? []);
        };
      }
      return batchGetCache;
    },
    get batchDelete() {
      if (!batchDeleteCache) {
        batchDeleteCache = async (selectors) => {
          debug(`${tableName}:batchDelete`, selectors);
          if (selectors.length < 1) {
            return;
          }
          return batchDelete(db, realTableName, selectors);
        };
      }
      return batchDeleteCache;
    },
  });
  return table;
}

export function withWithVersion(
  dataTables: DataTables,
  db: DynamoDBDocument,
  tableName: keyof DataTables
): VersionedDataTable<VersionedTableRecord> {
  assert(db, 'need a db');
  const table = dataTables[
    tableName
  ] as VersionedDataTable<VersionedTableRecord>;
  if (!table) {
    throw new Error(`No table named ${tableName}`);
  }

  let withLockCache: VersionedDataTable<VersionedTableRecord>['withLock'];

  Object.assign(table, {
    get withLock() {
      if (!withLockCache) {
        const locking = withLock(db, tableName);
        withLockCache = (
          id: string,
          fn: WithLockUserFunction<VersionedTableRecord>
        ) => locking(id, fn);
      }
      return withLockCache;
    },
  });

  return table;
}
