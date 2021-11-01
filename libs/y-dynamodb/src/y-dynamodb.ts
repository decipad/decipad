import { Buffer } from 'buffer';
import * as Y from 'yjs';
import { Observable } from 'lib0/observable';
import { noop } from '@decipad/utils';
import { fnQueue } from '@decipad/fnqueue';
import tables, { allPages } from '@decipad/services/tables';
import { DocSyncRecord } from '@decipad/backendtypes';

async function fetchUpdates(
  ddbPersistence: DynamodbPersistence
): Promise<void> {
  return ddbPersistence._mux.push(async () => {
    const data = await tables();
    const updates: Uint8Array[] = [];
    for await (const docsyncUpdate of allPages(data.docsyncupdates, {
      KeyConditionExpression: 'id = :id',
      ExpressionAttributeValues: {
        ':id': ddbPersistence.name,
      },
    })) {
      if (docsyncUpdate) {
        updates.push(Buffer.from(docsyncUpdate.data, 'base64'));
      }
    }

    ddbPersistence.doc.transact(() =>
      updates.forEach((val) => Y.applyUpdate(ddbPersistence.doc, val))
    );
  });
}

export class DynamodbPersistence extends Observable<string> {
  public db: IDBDatabase | null = null;
  public doc: Y.Doc;
  public name: string;
  public synced = false;
  public whenSynced: Promise<DynamodbPersistence>;

  public _mux = fnQueue();
  public _destroyed = false;

  constructor(name: string, doc: Y.Doc) {
    super();
    this.doc = doc;
    this.name = name;
    this.whenSynced = this._init();
    this._storeUpdate = this._storeUpdate.bind(this);
    this.destroy = this.destroy.bind(this);
    doc.on('update', this._storeUpdate);
    doc.on('destroy', this.destroy);
  }

  private async _init(): Promise<DynamodbPersistence> {
    const currState = Y.encodeStateAsUpdate(this.doc);
    await fetchUpdates(this);
    const data = await tables();
    await data.docsync.withLock(
      this.name,
      async (
        docsync = { id: this.name, _version: 0, data: '' }
      ): Promise<DocSyncRecord> => {
        return {
          id: docsync.id,
          _version: docsync._version + 1,
          data: Buffer.from(currState).toString('base64'),
        };
      }
    );
    this.synced = true;
    return this;
  }

  private async _storeUpdate(update: Uint8Array) {
    await this._mux.push(async () => {
      await this.whenSynced;
      const data = await tables();
      await data.docsyncupdates.put({
        id: this.name,
        seq: `${Date.now()}:${Math.floor(Math.random() * 10000)}`,
        data: Buffer.from(update).toString('base64'),
      });
      this.emit('saved', [this]);
    });
  }

  flush(): Promise<void> {
    return this._mux.flush().then(noop);
  }

  async destroy(): Promise<void> {
    this._destroyed = true;
    this.doc.off('update', this._storeUpdate);
    this.doc.off('destroy', this.destroy);
  }
}
