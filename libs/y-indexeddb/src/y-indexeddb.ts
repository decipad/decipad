import * as Y from 'yjs';
import * as idb from 'lib0/indexeddb';
import { Observable } from 'lib0/observable';
import { getDefined } from '@decipad/utils';
import { fnQueue } from '@decipad/fnqueue';

const updatesStoreName = 'updates';

export const PREFERRED_TRIM_SIZE = 500;

function getUpdatesStore(idbPersistence: IndexeddbPersistence, write = false) {
  const [updatesStore] = idb.transact(
    getDefined(idbPersistence.db),
    [updatesStoreName],
    write ? 'readwrite' : 'readonly'
  );

  return updatesStore;
}

export async function fetchUpdates(
  idbPersistence: IndexeddbPersistence
): Promise<IDBObjectStore> {
  return await idbPersistence._mux.push(async () => {
    let updatesStore = getUpdatesStore(idbPersistence);
    const updates = await idb.getAll(
      updatesStore,
      idb.createIDBKeyRangeLowerBound(idbPersistence._dbref, false)
    );

    idbPersistence.doc.transact(() =>
      updates.forEach((val) => Y.applyUpdate(idbPersistence.doc, val))
    );

    updatesStore = getUpdatesStore(idbPersistence);
    const lastKey = await idb.getLastKey(updatesStore);
    idbPersistence._dbref = lastKey + 1;

    updatesStore = getUpdatesStore(idbPersistence);
    const cnt = await idb.count(updatesStore);
    idbPersistence._dbsize = cnt;

    return updatesStore;
  });
}

export async function storeState(
  idbPersistence: IndexeddbPersistence,
  forceStore = true
): Promise<void> {
  const updatesStore = await fetchUpdates(idbPersistence);

  if (forceStore || idbPersistence._dbsize >= PREFERRED_TRIM_SIZE) {
    await idb.addAutoKey(
      updatesStore,
      Y.encodeStateAsUpdate(idbPersistence.doc)
    );
    await idb.del(
      updatesStore,
      idb.createIDBKeyRangeUpperBound(idbPersistence._dbref, true)
    );
    idbPersistence._dbsize = await idb.count(updatesStore);
  }
}

export async function clearDocument(name: string): Promise<void> {
  await idb.deleteDB(name);
}

export class IndexeddbPersistence extends Observable<string> {
  public db: IDBDatabase | null = null;
  public doc: Y.Doc;
  public name: string;
  public synced = false;
  public whenSynced: Promise<IndexeddbPersistence>;

  public _dbref = 0;
  public _dbsize = 0;
  public _mux = fnQueue();

  private _db: Promise<IDBDatabase>;
  private _storeTimeoutId: ReturnType<typeof setTimeout> | null = null;
  /**
   * Timeout in ms untill data is merged and persisted in idb.
   */
  private _storeTimeout = 1000;
  private _storeUpdate: (update: Uint8Array) => Promise<void>;

  constructor(name: string, doc: Y.Doc) {
    super();
    this.doc = doc;
    this.name = name;
    this._db = idb.openDB(name, (db) =>
      idb.createStores(db, [['updates', { autoIncrement: true }], ['custom']])
    );
    this.whenSynced = this._db.then(async (db) => {
      this.db = db;
      const currState = Y.encodeStateAsUpdate(doc);
      await fetchUpdates(this);
      const updatesStore = getUpdatesStore(this, true);
      await idb.addAutoKey(updatesStore, currState);
      this.emit('synced', [this]);
      this.synced = true;
      return this;
    });

    this._storeUpdate = async (update: Uint8Array) => {
      await this._mux.push(async () => {
        if (this.db) {
          const updatesStore = getUpdatesStore(this, true);
          await idb.addAutoKey(updatesStore, update);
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
    };

    doc.on('update', this._storeUpdate);
    this.destroy = this.destroy.bind(this);
    doc.on('destroy', this.destroy);
  }

  async destroy(): Promise<void> {
    if (this._storeTimeoutId) {
      clearTimeout(this._storeTimeoutId);
    }
    this.doc.off('update', this._storeUpdate);
    this.doc.off('destroy', this.destroy);
    const db = await this._db;
    await db.close();
  }
}
