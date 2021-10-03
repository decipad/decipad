import * as Y from 'yjs';
import * as idb from 'lib0/indexeddb';
import * as mutex from 'lib0/mutex';
import { Observable } from 'lib0/observable';
import { getDefined } from '@decipad/utils';

const customStoreName = 'custom';
const updatesStoreName = 'updates';

export const PREFERRED_TRIM_SIZE = 500;

/**
 * @param {IndexeddbPersistence} idbPersistence
 */
export function fetchUpdates(idbPersistence: IndexeddbPersistence) {
  const [updatesStore] = idb.transact(getDefined(idbPersistence.db), [
    updatesStoreName,
  ]); // , 'readonly')
  return idb
    .getAll(
      updatesStore,
      idb.createIDBKeyRangeLowerBound(idbPersistence._dbref, false)
    )
    .then((updates) =>
      idbPersistence._mux(() =>
        idbPersistence.doc.transact(() =>
          updates.forEach((val) => Y.applyUpdate(idbPersistence.doc, val))
        )
      )
    )
    .then(() =>
      idb.getLastKey(updatesStore).then((lastKey) => {
        idbPersistence._dbref = lastKey + 1;
      })
    )
    .then(() =>
      idb.count(updatesStore).then((cnt) => {
        idbPersistence._dbsize = cnt;
      })
    )
    .then(() => updatesStore);
}

/**
 * @param {IndexeddbPersistence} idbPersistence
 * @param {boolean} forceStore
 */
export const storeState = (
  idbPersistence: IndexeddbPersistence,
  forceStore = true
) =>
  fetchUpdates(idbPersistence).then((updatesStore) => {
    if (forceStore || idbPersistence._dbsize >= PREFERRED_TRIM_SIZE) {
      idb
        .addAutoKey(updatesStore, Y.encodeStateAsUpdate(idbPersistence.doc))
        .then(() =>
          idb.del(
            updatesStore,
            idb.createIDBKeyRangeUpperBound(idbPersistence._dbref, true)
          )
        )
        .then(() =>
          idb.count(updatesStore).then((cnt) => {
            idbPersistence._dbsize = cnt;
          })
        );
    }
  });

/**
 * @param {string} name
 */
export const clearDocument = (name: string) => idb.deleteDB(name);

/**
 * @extends Observable<string>
 */
export class IndexeddbPersistence extends Observable<string> {
  public db: IDBDatabase | null = null;
  public doc: Y.Doc;
  public name: string;
  public synced = false;
  public whenSynced: Promise<IndexeddbPersistence>;

  public _dbref = 0;
  public _dbsize = 0;
  public _mux: mutex.mutex;

  private _db: Promise<IDBDatabase>;
  private _storeTimeoutId: ReturnType<typeof setTimeout> | null = null;
  /**
   * Timeout in ms untill data is merged and persisted in idb.
   */
  private _storeTimeout = 1000;
  private _storeUpdate: (update: Uint8Array) => Promise<void>;

  /**
   * @param {string} name
   * @param {Y.Doc} doc
   */
  constructor(name: string, doc: Y.Doc) {
    super();
    this.doc = doc;
    this.name = name;
    this._mux = mutex.createMutex();
    this._db = idb.openDB(name, (db) =>
      idb.createStores(db, [['updates', { autoIncrement: true }], ['custom']])
    );
    this.whenSynced = this._db.then((db) => {
      this.db = db;
      const currState = Y.encodeStateAsUpdate(doc);
      return fetchUpdates(this)
        .then((updatesStore) => idb.addAutoKey(updatesStore, currState))
        .then(() => {
          this.emit('synced', [this]);
          this.synced = true;
          return this;
        });
    });
    /**
     * @param {Uint8Array} update
     */
    this._storeUpdate = (update) =>
      this._mux(() => {
        if (this.db) {
          const [updatesStore] = idb.transact(this.db, [updatesStoreName]);
          idb.addAutoKey(updatesStore, update);
          if (++this._dbsize >= PREFERRED_TRIM_SIZE) {
            // debounce store call
            if (this._storeTimeoutId !== null) {
              clearTimeout(this._storeTimeoutId);
            }
            this._storeTimeoutId = setTimeout(() => {
              storeState(this, false);
              this._storeTimeoutId = null;
            }, this._storeTimeout);
          }
        }
      });
    doc.on('update', this._storeUpdate);
    this.destroy = this.destroy.bind(this);
    doc.on('destroy', this.destroy);
  }

  destroy() {
    if (this._storeTimeoutId) {
      clearTimeout(this._storeTimeoutId);
    }
    this.doc.off('update', this._storeUpdate);
    this.doc.off('destroy', this.destroy);
    return this._db.then((db) => {
      db.close();
    });
  }

  /**
   * Destroys this instance and removes all data from indexeddb.
   */
  clearData(): Promise<void> {
    return this.destroy().then(() => {
      idb.deleteDB(this.name);
    });
  }

  get(
    key: string | number | ArrayBuffer | Date
  ): Promise<string | number | ArrayBuffer | Date | any> {
    return this._db.then((db) => {
      const [custom] = idb.transact(db, [customStoreName], 'readonly');
      return idb.get(custom, key);
    });
  }

  set(
    key: string | number | ArrayBuffer | Date,
    value: string | number | ArrayBuffer | Date
  ): Promise<string | number | ArrayBuffer | Date> {
    return this._db.then((db) => {
      const [custom] = idb.transact(db, [customStoreName]);
      return idb.put(custom, value, key);
    });
  }

  del(key: string | number | ArrayBuffer | Date): Promise<void> {
    return this._db.then((db) => {
      const [custom] = idb.transact(db, [customStoreName]);
      return idb.del(custom, key);
    });
  }
}
