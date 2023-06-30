import Bluebird from 'cypress/types/bluebird';

export interface SerializedDatabase {
  name: string;
  version: number;
  objectStores: SerializedObjectStore[];
}

export interface SerializedObjectStore {
  name: string;
  keyPath: string | string[];
  data: { key: IDBValidKey; value: any }[];
}

export interface SerializeOptions {
  databases: string[];
}

export const serializeAllDatabases = (
  win: Window,
  options: SerializeOptions
): Bluebird<SerializedDatabase[]> => {
  return new Cypress.Promise<SerializedDatabase[]>((resolve, reject) => {
    const allDatabases = Promise.all(
      options.databases.map((dbName) =>
        promisifyRequest(win.indexedDB.open(dbName)).then(serializeDatabase)
      )
    );

    return allDatabases.then(resolve).catch(reject);
  });
};

const serializeDatabase = async (
  db: IDBDatabase
): Promise<SerializedDatabase> => {
  const transaction = db.transaction(db.objectStoreNames);

  const serializedObjectStore = async (
    storeName: string
  ): Promise<SerializedObjectStore> =>
    new Promise((resolve, reject) => {
      const objectStore = transaction.objectStore(storeName);
      const store = objectStore.openCursor();

      const data: { key: IDBValidKey; value: any }[] = [];

      store.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
        if (cursor) {
          data.push({ key: cursor.key, value: cursor.value });
          cursor.continue();
        } else {
          resolve({
            name: objectStore.name,
            keyPath: objectStore.keyPath,
            data: data,
          });
        }
      };

      store.onerror = () => {
        reject(store.error);
      };
    });

  const serializedObjectStores = await Promise.all(
    Array.from(db.objectStoreNames).map(serializedObjectStore)
  );

  return {
    name: db.name,
    version: db.version,
    objectStores: serializedObjectStores,
  };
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

export const deserializeAllDatabases = (
  win: Window,
  databases: SerializedDatabase[]
): Bluebird<void> => {
  return new Cypress.Promise<void>((resolve, reject) =>
    Promise.all(
      databases.map((db) => deleteDatabase(win, db.name).then(() => db))
    )
      .then((dbs) => Promise.all(dbs.map((db) => restoreDatabase(win, db))))
      .then(() => resolve())
      .catch((err) => reject(err))
  );
};

const deleteDatabase = (win: Window, name: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const deleteRequest = win.indexedDB.deleteDatabase(name);
    deleteRequest.onsuccess = () => resolve();
    deleteRequest.onerror = () => reject(deleteRequest.error);
  });
};
const restoreDatabase = (
  win: Window,
  database: SerializedDatabase
): Promise<void> => {
  return new Promise((resolve, reject) => {
    const openRequest = win.indexedDB.open(database.name, database.version);
    openRequest.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = (event.target as any).result;
      for (const store of database.objectStores) {
        if (!db.objectStoreNames.contains(store.name)) {
          const objectStore = db.createObjectStore(store.name, {
            keyPath: store.keyPath,
          });

          for (const record of store.data) {
            objectStore.add(record.value, record.key);
          }
        }
      }
    };

    openRequest.onsuccess = () => {
      console.log('Database restoration successful.');
      resolve();
    };

    openRequest.onerror = () => {
      console.error('Failed to restore database.', openRequest.error);
      reject(openRequest.error);
    };
  });
};
