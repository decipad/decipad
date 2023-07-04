export type IDBObject = { key: IDBValidKey; value: any };
export type IDBStoreRecord = Record<string, IDBObject[]>;

/**
 * Export all data from an IndexedDB database
 *
 * @see https://gist.github.com/loilo/ed43739361ec718129a15ae5d531095b
 *
 * @param {IDBDatabase} idbDatabase The database to export from
 * @return {Promise<string>}
 */
export function exportToJson(
  idbDatabase: IDBDatabase
): Promise<IDBStoreRecord> {
  return new Promise((resolve, reject) => {
    const exportObject: IDBStoreRecord = {};
    if (idbDatabase.objectStoreNames.length === 0) {
      resolve(exportObject);
    } else {
      const transaction = idbDatabase.transaction(
        idbDatabase.objectStoreNames,
        'readonly'
      );

      transaction.addEventListener('error', reject);

      for (const storeName of idbDatabase.objectStoreNames) {
        const allObjects: IDBObject[] = [];
        transaction
          .objectStore(storeName)
          .openCursor()
          .addEventListener('success', (event) => {
            const cursor = (event.target as IDBRequest<IDBCursorWithValue>)
              .result;
            if (cursor) {
              // Cursor holds value, put it into store data
              allObjects.push(cursor.value);
              cursor.continue();
            } else {
              // No more values, store is done
              exportObject[storeName] = allObjects;

              // Last store was handled
              if (
                idbDatabase.objectStoreNames.length ===
                Object.keys(exportObject).length
              ) {
                resolve(exportObject);
              }
            }
          });
      }
    }
  });
}

/**
 * Import data from JSON into an IndexedDB database.
 * This does not delete any existing data from the database, so keys may clash.
 *
 * @see https://gist.github.com/loilo/ed43739361ec718129a15ae5d531095b
 *
 * @param {IDBDatabase} idbDatabase Database to import into
 * @param {string}      json        Data to import, one key per object store
 * @return {Promise<void>}
 */
export function importFromJson(
  idbDatabase: IDBDatabase,
  json: any
): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = idbDatabase.transaction(
      idbDatabase.objectStoreNames,
      'readwrite'
    );
    transaction.addEventListener('error', reject);

    var importObject = json;
    for (const storeName of idbDatabase.objectStoreNames) {
      let count = 0;
      for (const toAdd of importObject[storeName]) {
        const request = transaction.objectStore(storeName).add(toAdd);
        request.addEventListener('success', () => {
          count++;
          if (count === importObject[storeName].length) {
            // Added all objects for this store
            delete importObject[storeName];
            if (Object.keys(importObject).length === 0) {
              // Added all object stores
              resolve();
            }
          }
        });
      }
    }
  });
}

/**
 * Clear a database
 *
 * @param {IDBDatabase} idbDatabase The database to delete all data from
 * @return {Promise<void>}
 */
export function clearDatabase(idbDatabase: IDBDatabase): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = idbDatabase.transaction(
      idbDatabase.objectStoreNames,
      'readwrite'
    );
    transaction.addEventListener('error', reject);

    let count = 0;
    for (const storeName of idbDatabase.objectStoreNames) {
      transaction
        .objectStore(storeName)
        .clear()
        .addEventListener('success', () => {
          count++;
          if (count === idbDatabase.objectStoreNames.length) {
            // Cleared all object stores
            resolve();
          }
        });
    }
  });
}
