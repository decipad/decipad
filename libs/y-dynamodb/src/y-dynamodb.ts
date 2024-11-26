/* eslint-disable no-console */
import { Buffer } from 'buffer';
import type { Doc as YDoc } from 'yjs';
import { applyUpdate, mergeUpdates } from 'yjs';
import { Observable } from 'lib0/observable';
import { getDefined, noop } from '@decipad/utils';
import { fnQueue } from '@decipad/fnqueue';
import tables, { allPages } from '@decipad/tables';
import { nanoid } from 'nanoid';
import pick from 'lodash/pick';

const DYNAMODB_PERSISTENCE_ORIGIN = 'ddb';
const MAX_ALLOWED_RECORD_SIZE_BYTES = 150_000;

interface DynamodbPersistenceOptions {
  saveOnUpdate?: boolean;
}

export class DynamodbPersistence extends Observable<string> {
  public db: IDBDatabase | null = null;
  public doc: YDoc;
  public name: string;
  public synced = false;
  public whenSynced: Promise<DynamodbPersistence>;
  public version?: string;

  private _mux = fnQueue();
  private _readOnly: boolean;
  private _pendingSaves = 0;

  constructor(
    name: string,
    doc: YDoc,
    version?: string,
    readOnly = false,
    options: DynamodbPersistenceOptions = {}
  ) {
    super();
    this.doc = doc;
    this.name = name;
    this._readOnly = readOnly;
    this.version = version;
    this.whenSynced = this._init();
    this.destroy = this.destroy.bind(this);
    doc.on('destroy', this.destroy);
    this._onUpdate = this._onUpdate.bind(this);
    if (options.saveOnUpdate) {
      doc.on('update', this._onUpdate);
    }
  }

  private async _init(): Promise<DynamodbPersistence> {
    await this._fetchAndProcessUpdates();
    this.synced = true;
    return this;
  }

  private _fetchAndProcessUpdates(): Promise<void> {
    return this._mux.push(async () => {
      const updates = await (this.version
        ? this._fetchSnapshot()
        : this._fetchUpdates());

      this._processUpdates(updates);
    });
  }

  private async _fetchSnapshot(): Promise<Uint8Array[]> {
    const data = await tables();
    const updates: Uint8Array[] = [];
    for await (const snapshot of allPages(data.docsyncsnapshots, {
      IndexName: 'byDocsyncIdAndSnapshotName',
      KeyConditionExpression:
        'docsync_id = :docsync_id AND snapshotName = :name',
      ExpressionAttributeValues: {
        ':docsync_id': this.name,
        ':name': getDefined(this.version),
      },
    })) {
      if (snapshot && snapshot.data) {
        updates.push(Buffer.from(snapshot.data, 'base64'));
      }
    }
    return updates;
  }

  private async _fetchUpdates(): Promise<Uint8Array[]> {
    const data = await tables();
    const updates: Uint8Array[] = [];
    for await (const docsyncUpdate of allPages(data.docsyncupdates, {
      KeyConditionExpression: 'id = :id',
      ExpressionAttributeValues: {
        ':id': this.name,
      },
      ConsistentRead: true, // we need consistent reads to make sure we have all updates
    })) {
      if (docsyncUpdate && docsyncUpdate.data) {
        updates.push(Buffer.from(docsyncUpdate.data, 'base64'));
      }
    }
    return updates;
  }

  private _processUpdates(updates: Uint8Array[]): void {
    this.doc.transact(() =>
      updates
        .filter(Boolean) // make sure we don't have any sneaky undefineds
        .filter((buf) => Buffer.isBuffer(buf)) // make sure we only have buffers
        .filter((buf) => buf.length > 0) // make sure we only have non-empty
        .forEach((val) => {
          try {
            applyUpdate(this.doc, val, DYNAMODB_PERSISTENCE_ORIGIN);
          } catch (err) {
            // eslint-disable-next-line no-console
            console.error(`Error applying update ${val}`, err);
          }
        })
    );

    this.emit('fetched', [this]);
  }

  async storeUpdate(
    update: Uint8Array,
    origin: unknown,
    skipNotif = false
  ): Promise<void> {
    if (
      this._readOnly ||
      this.version ||
      origin === DYNAMODB_PERSISTENCE_ORIGIN
    ) {
      return;
    }
    this._pendingSaves += 1;
    await this._mux.push(async () => {
      try {
        await this.whenSynced;
        const data = await tables();
        const updateData = Buffer.from(update).toString('base64');
        console.warn('storeUpdate', updateData.length);
        await data.docsyncupdates.put(
          {
            id: this.name,
            seq: `${Date.now()}:${Math.floor(
              Math.random() * 10000
            )}:${nanoid()}`,
            data: updateData,
          },
          skipNotif ? false : 0.1
        );
        this.emit('saved', [this]);
      } finally {
        this._pendingSaves -= 1;
        if (this._pendingSaves === 0) {
          this.emit('flushed', [this]);
        }
      }
    });
  }

  _onUpdate(update: Uint8Array, origin: unknown) {
    if (origin !== DYNAMODB_PERSISTENCE_ORIGIN) {
      this.storeUpdate(update, origin);
    }
  }

  async compact(): Promise<void> {
    if (this._readOnly || this.version) {
      return;
    }
    await this.whenSynced;
    const data = await tables();
    const updates = allPages(data.docsyncupdates, {
      KeyConditionExpression: 'id = :id',
      ExpressionAttributeValues: {
        ':id': this.name,
      },
    });
    let merged: Uint8Array | undefined;
    let toDelete: Array<{ id: string; seq: string }> = [];

    const mergedSize = () => merged?.length ?? 0;

    const pushToDataBase = async () => {
      if (toDelete.length > 1) {
        await this.storeUpdate(getDefined(merged), 'compaction', true);
        data.docsyncupdates.batchDelete(toDelete);
      }
      merged = undefined;
      toDelete = [];
    };

    for await (const update of updates) {
      if (!update?.data) {
        continue;
      }
      const updateId = pick(update, ['id', 'seq']);
      const { data: dataString } = update;
      const dataBuffer = Buffer.from(dataString, 'base64');
      if (mergedSize() + dataString.length < MAX_ALLOWED_RECORD_SIZE_BYTES) {
        merged = merged ? mergeUpdates([merged, dataBuffer]) : dataBuffer;
        toDelete.push(updateId);
      } else {
        // eslint-disable-next-line no-await-in-loop
        await pushToDataBase();
        merged = dataBuffer;
        toDelete.push(updateId);
      }
    }
    await pushToDataBase();
  }

  flush(): Promise<void> {
    return this._mux.flush().then(noop);
  }

  destroy() {
    this.doc.off('destroy', this.destroy);
    this.doc.off('update', this._onUpdate);
  }
}
