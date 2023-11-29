/* eslint-disable no-param-reassign */
/* eslint-disable no-underscore-dangle */
/* eslint-disable-next-line import/no-extraneous-dependencies */
import arc from '@architect/functions';
import {
  ConcreteDataTable,
  ConcreteRecord,
  DataTable,
  DataTables,
  EnhancedDataTable,
  EnhancedDataTables,
  TableName,
  TableRecordIdentifier,
  VersionedDataTable,
  VersionedDataTables,
  VersionedTableRecord,
} from '@decipad/backendtypes';
import { withLock, WithLockUserFunction } from '@decipad/dynamodb-lock';
import { unique } from '@decipad/utils';
import assert from 'assert';
import { DynamoDBDocument } from '@aws-sdk/lib-dynamodb';
import { timestamp } from './timestamp';
import { debug } from './debug';
import { batchDelete } from './batchDelete';

interface ArcServices {
  tables: Record<TableName, string>;
}

type Arc = typeof arc & {
  services: () => Promise<ArcServices>;
};

/**
 * We have a record here so we are forced by typescript to add the
 * needed keys, avoids some run-time errors.
 */
const enhancedTables: Record<keyof EnhancedDataTables, null> = {
  docsyncupdates: null,
  users: null,
  userkeys: null,
  usergoals: null,
  userbackups: null,
  permissions: null,
  workspaces: null,
  pads: null,
  sections: null,
  workspaceroles: null,
  invites: null,
  futurefileattachments: null,
  fileattachments: null,
  externaldatasources: null,
  externaldatasourcekeys: null,
  secrets: null,
  workspacesubscriptions: null,
  aiusage: null,
  workspacexecutedqueries: null,
};
const getEnhancedTables = (): Array<keyof EnhancedDataTables> =>
  Object.keys(enhancedTables) as Array<keyof EnhancedDataTables>;

const observedTables: Record<keyof DataTables, null> = {
  userkeys: null,
  permissions: null,
  tags: null,
  usertaggedresources: null,
  fileattachments: null,
  docsyncupdates: null,
  docsyncsnapshots: null,
  userbackups: null,
  users: null,
  workspaces: null,
  pads: null,
  sections: null,
  workspaceroles: null,
  invites: null,
  futurefileattachments: null,
  externaldatasources: null,
  externaldatasourcekeys: null,
  usergoals: null,
  secrets: null,
  workspacesubscriptions: null,
  workspacexecutedqueries: null,
  aiusage: null,
  _doc: null,
  usertags: null,
  verificationrequests: null,
  subscriptions: null,
  userkeyvalidations: null,
  collabs: null,
  connections: null,
  docsync: null,
  allowlist: null,
  superadminusers: null,
  logs: null,
};
const getObservedTables = (): Array<keyof DataTables> =>
  Object.keys(observedTables) as Array<keyof DataTables>;

const versionedTables: Record<keyof VersionedDataTables, null> = {
  docsync: null,
};
const getVersionedTables = (): Array<keyof VersionedDataTables> =>
  Object.keys(versionedTables) as Array<keyof VersionedDataTables>;

let tablesPromise: Promise<DataTables>;

export const tables = (): Promise<DataTables> => {
  if (tablesPromise) {
    return tablesPromise;
  }

  const p = new Promise<DataTables>((resolve, reject) => {
    Promise.all([(arc as Arc).services(), arc.tables()])
      .then(([services, _tables]) => {
        const tables = _tables as unknown as DataTables;
        for (const enhancedTableName of getEnhancedTables()) {
          enhance(
            tables,
            enhancedTableName as TableName,
            tables._doc,
            services as ArcServices
          );
        }
        for (const observedTable of getObservedTables()) {
          observe(tables, observedTable);
        }
        for (const versionedTable of getVersionedTables()) {
          withWithVersion(tables, tables._doc, versionedTable);
        }
        resolve(tables);
      })
      .catch(reject);
  });

  tablesPromise = p;

  return p;
};

function observe(dataTables: DataTables, tableName: keyof DataTables) {
  const table = dataTables[tableName] as ConcreteDataTable;
  if (!table) {
    throw new Error(`No table named ${tableName}`);
  }
  if (table.__deci_observed__) {
    return;
  }
  table.__deci_observed__ = true;

  table.put = putReplacer(table, tableName, table.put);
  table.delete = deleteReplacer(table, tableName, table.delete);
}

function randomPublish(eventProbability: number): boolean {
  return Math.random() <= eventProbability;
}

function putReplacer<T extends ConcreteRecord>(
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

function deleteReplacer<T extends ConcreteRecord>(
  table: DataTable<T>,
  tableName: keyof DataTables,
  method: (id: TableRecordIdentifier) => Promise<void>
): (id: TableRecordIdentifier, noEvents: boolean) => Promise<void> {
  return async function replaceDelete(
    args: TableRecordIdentifier,
    noEvents = false
  ) {
    const recordBeforeDelete = !noEvents ?? (await table.get({ id: args.id }));
    await method.call(table, args);

    if (!noEvents) {
      await arc.queues.publish({
        name: `${tableName}-changes`,
        payload: {
          table: tableName,
          action: 'delete',
          args,
          recordBeforeDelete,
        },
      });
    }
  };
}

function enhance(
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

  // TODO type this magic property
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  table.create = async function create(doc: any, noEvents = false) {
    if (!doc.createdAt) {
      /* eslint-disable-next-line no-param-reassign */
      doc.createdAt = timestamp();
    }

    return table.put(doc, noEvents);
  };

  table.batchGet = async function batchGet(ids: string[]) {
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

  table.batchDelete = async (selectors) => {
    debug(`${tableName}:batchDelete`, selectors);
    if (selectors.length < 1) {
      return;
    }
    return batchDelete(db, realTableName, selectors);
  };

  table.increment = async function increment(
    valuesWithKey: Record<string, number | string>
  ): Promise<void> {
    debug(`${tableName}:increment`, JSON.stringify(valuesWithKey));

    const id = valuesWithKey.id as string;
    delete valuesWithKey.id;

    const updateExpressions = Object.entries(valuesWithKey)
      .map(([k, v]) => {
        if (typeof v === 'number') {
          return `${k} = ${k} + :${k}`;
        }
        return `${k} = :${k}`;
      })
      .join(',');

    const keysWithColon = {} as Record<string, string | number>;
    for (const [k, v] of Object.entries(valuesWithKey)) {
      keysWithColon[`:${k}`] = v;
    }

    const exists = await table.get({ id });
    console.log('=====');
    console.log(JSON.stringify(exists));
    console.log('=====');

    if (exists) {
      await db.update({
        TableName: realTableName,
        Key: {
          id,
        },
        UpdateExpression: `SET ${updateExpressions}`,
        ExpressionAttributeValues: keysWithColon,
      });
      return;
    }

    await table.put({ id, ...valuesWithKey });
  };

  return table;
}

function withWithVersion(
  dataTables: DataTables,
  db: DynamoDBDocument,
  tableName: keyof VersionedDataTables
): VersionedDataTable<VersionedTableRecord> {
  assert(db, 'need a db');
  const table = dataTables[
    tableName
  ] as VersionedDataTable<VersionedTableRecord>;
  if (!table) {
    throw new Error(`No table named ${tableName}`);
  }
  const locking = withLock(db, tableName);
  table.withLock = (
    id: string,
    fn: WithLockUserFunction<VersionedTableRecord>
  ) => locking(id, fn);
  return table;
}
