import Bluebird from 'cypress/types/bluebird';
import { IDBStoreRecord, exportToJson, importFromJson } from './serializer';

export interface SerializedDatabase {
  name: string;
  version: number;
  objectStores: IDBStoreRecord;
}

export interface SerializeOptions {
  databases: string[];
}

export const openDatabase = (
  win: Window,
  name: string,
  version: number
): Promise<IDBDatabase> => {
  return promisifyRequest(win.indexedDB.open(name, version));
};

const promisifyRequest = <T>(request: IDBRequest<T>) => {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
};

export const serializeAllDatabases = (
  win: Window,
  options: SerializeOptions
): Bluebird<SerializedDatabase[]> => {
  const allDatabases = options.databases.map(async (dbName) => {
    const db = await openDatabase(win, dbName, 1);
    const json = await exportToJson(db);

    return {
      name: db.name,
      version: db.version,
      objectStores: json,
    };
  });

  return toBluebird(Promise.all(allDatabases));
};

export const deserializeAllDatabases = (
  win: Window,
  serializedDatabases: SerializedDatabase[]
): Bluebird<void> => {
  const allDatabases = serializedDatabases.map(async (serializedDatabase) => {
    const db = await openDatabase(
      win,
      serializedDatabase.name,
      serializedDatabase.version
    );

    return importFromJson(db, serializedDatabase.objectStores);
  });

  return toBluebird(Promise.all(allDatabases)).then(() => {});
};

const toBluebird = <T>(promise: Promise<T>): Bluebird<T> => {
  return new Cypress.Promise<T>((resolve, reject) => {
    promise.then(resolve).catch(reject);
  });
};
