import * as Y from 'yjs';
import * as idb from 'lib0/indexeddb';
import { Observable } from 'lib0/observable';
import { getDefined } from '@decipad/utils';
import { fnQueue } from '@decipad/fnqueue';
import tables from '@decipad/services/tables';

const updatesStoreName = 'updates';

export const PREFERRED_TRIM_SIZE = 500;

export async function fetchUpdates(
  ddbPersistence: DynamodbPersistence
): Promise<void> {
  return ddbPersistence._mux.push(async () => {
    await maybeWithStore(ddbPersistence, false, async (store) => {
      const updates = await idb.getAll(
        store,
        idb.createIDBKeyRangeLowerBound(ddbPersistence._dbref, false)
      );

      ddbPersistence.doc.transact(() =>
        updates.forEach((val) => Y.applyUpdate(ddbPersistence.doc, val))
      );

      await maybeWithStore(ddbPersistence, false, async (store2) => {
        const lastKey = await idb.getLastKey(store2);
        // eslint-disable-next-line no-param-reassign
        ddbPersistence._dbref = lastKey + 1;
        await maybeWithStore(ddbPersistence, false, async (store3) => {
          const cnt = await idb.count(store3);
          // eslint-disable-next-line no-param-reassign
          ddbPersistence._dbsize = cnt;
        });
      });
    });
  });
}

export async function storeState(
  ddbPersistence: DynamodbPersistence,
  forceStore = true
): Promise<void> {
  await fetchUpdates(ddbPersistence);

  if (forceStore || ddbPersistence._dbsize >= PREFERRED_TRIM_SIZE) {
    await maybeWithStore(ddbPersistence, false, async (store) => {
      await idb.addAutoKey(store, Y.encodeStateAsUpdate(ddbPersistence.doc));
      ddbPersistence.emit('saved', [ddbPersistence]);
      await maybeWithStore(ddbPersistence, true, async (store2) => {
        await idb.del(
          store2,
          idb.createIDBKeyRangeUpperBound(ddbPersistence._dbref, true)
        );
      });
    });
  }
}

export async function clearDocument(name: string): Promise<void> {
  await idb.deleteDB(name);
}

export class DynamodbPersistence extends Observable<string> {
  public db: IDBDatabase | null = null;
  public doc: Y.Doc;
  public name: string;
  public synced = false;
  public whenSynced: Promise<DynamodbPersistence>;

  public _mux = fnQueue();
  public _destroyed = false;

  private _db: Promise<IDBDatabase>;

  constructor(name: string, doc: Y.Doc) {
    super();
    this.doc = doc;
    this.name = name;
    this._db = idb.openDB(name, (db) =>
      idb.createStores(db, [['updates', { autoIncrement: true }]])
    );
    this.whenSynced = this._init();
    this._storeUpdate = this._storeUpdate.bind(this);
    this.destroy = this.destroy.bind(this);
    doc.on('update', this._storeUpdate);
    doc.on('destroy', this.destroy);
  }

  private async _init(): Promise<DynamodbPersistence> {
    this.db = await this._db;
    const currState = Y.encodeStateAsUpdate(this.doc);
    await fetchUpdates(this);
    return maybeWithStore(
      this,
      true,
      async (store): Promise<DynamodbPersistence> => {
        await idb.addAutoKey(store, currState);
        this.emit('synced', [this]);
        this.synced = true;
        return this;
      }
    ).then((store) => {
      return new Promise((resolve) => {
        if (store) {
          resolve(store);
        }
      });
    });
  }

  private async _storeUpdate(update: Uint8Array) {
    await this._mux.push(async () => {
      await this.whenSynced;
      const data = await tables();
      await maybeWithStore(this, true, async (store) => {
        await idb.addAutoKey(store, update);
        this.emit('saved', [this]);
      });
    });
  }

  async destroy(): Promise<void> {
    this._destroyed = true;
    this.doc.off('update', this._storeUpdate);
    this.doc.off('destroy', this.destroy);
  }
}
