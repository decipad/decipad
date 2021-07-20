import { ReplicationStatus, ReplicaStorage } from '@decipad/interfaces';

type InternalItemMetadata = [savedAt: number, savedRemotely: boolean];
interface ItemMetadata {
  savedAt?: number;
  savedRemotely?: boolean;
}

const metaKeyStarter = '@m';

export class LRUStorage implements ReplicaStorage {
  private store: Storage;

  constructor(extendsStore: Storage) {
    this.store = extendsStore;
  }

  get length(): number {
    return this.store.length;
  }

  setItem(key: string, value: string): void {
    try {
      this.unsafeSetItem(key, value);
    } catch (err) {
      if (isStorageExceededException(err) && this.tryClearStorage()) {
        return this.setItem(key, value);
      }
      throw err;
    }
  }

  getItem(key: string) {
    return this.store.getItem(key);
  }

  removeItem(key: string) {
    this.store.removeItem(key);
    this.removeMetadata(key);
  }

  clear() {
    this.store.clear();
  }

  key(n: number): string | null {
    return this.store.key(n);
  }

  setReplicationStatus(key: string, status: ReplicationStatus) {
    const meta = this.getMetadata(key);
    if (meta) {
      const savedRemotely = status === ReplicationStatus.SavedRemotely;
      this.mergeMetadata(key, { savedRemotely });
    }
  }

  private unsafeSetItem(key: string, value: string) {
    this.store.setItem(key, value);
    this.mergeMetadata(key, { savedAt: timestamp() });
  }

  private tryClearStorage(): boolean {
    const evictKey = this.getOldestKey();
    if (evictKey) {
      this.removeItem(evictKey);
      return true;
    }
    return false;
  }

  private getOldestKey(): string | null {
    // scan the whole of internal storeage keys to get the oldest key
    // not the fastest of algorithms, but it should do the trick.
    let oldestKey: null | string = null;
    let oldestTimestamp = timestamp();
    for (let i = 0; i < this.store.length; i++) {
      const key = this.store.key(i);
      if (key && !key.startsWith(metaKeyStarter)) {
        const meta = this.getMetadata(key);
        if (meta) {
          const { savedAt, savedRemotely = false } = meta;
          if (savedRemotely && savedAt && savedAt < oldestTimestamp) {
            oldestKey = key;
            oldestTimestamp = savedAt;
          }
        }
      }
    }
    return oldestKey;
  }

  private mergeMetadata(key: string, metadata: ItemMetadata) {
    const m = this.getMetadata(key) || {};
    this.saveMetadata(key, { ...m, ...metadata });
  }

  private saveMetadata(key: string, metadata: ItemMetadata) {
    this.store.setItem(
      this.metadataKey(key),
      JSON.stringify([metadata.savedAt, metadata.savedRemotely])
    );
  }

  private getMetadata(key: string): ItemMetadata | null {
    const m = this.getItem(this.metadataKey(key));
    const metadata = m ? (JSON.parse(m) as InternalItemMetadata) : null;
    if (metadata !== null) {
      return {
        savedAt: metadata[0],
        savedRemotely: metadata[1] || false,
      };
    }
    return null;
  }

  private removeMetadata(key: string) {
    this.store.removeItem(this.metadataKey(key));
  }

  private metadataKey(key: string): string {
    return metaKeyStarter + key;
  }
}

function isStorageExceededException(err: DOMException): boolean {
  return (
    // everything except Firefox
    err.code === 22 ||
    // Firefox
    err.code === 1014 ||
    // test name field too, because code might not be present
    // everything except Firefox
    err.name === 'QuotaExceededError' ||
    // Firefox
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED'
  );
}

function timestamp() {
  return Date.now();
}
