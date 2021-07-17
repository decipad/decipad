type ItemMetadata = [savedAt: number];

const metaKeyStarter = '@m';

export class LRUStorage implements Storage {
  private store: Storage;

  constructor(extendsStore: Storage = global.localStorage) {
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

  private unsafeSetItem(key: string, value: string) {
    this.store.setItem(key, value);
    this.saveMetadata(key);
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
          const [savedAt] = meta;
          if (savedAt < oldestTimestamp) {
            oldestKey = key;
            oldestTimestamp = savedAt;
          }
        }
      }
    }
    return oldestKey;
  }

  private saveMetadata(key: string) {
    const metadata = [timestamp()];
    this.store.setItem(this.metadataKey(key), JSON.stringify(metadata));
  }

  private getMetadata(key: string): ItemMetadata | null {
    const m = this.getItem(this.metadataKey(key));
    return m ? JSON.parse(m) : null;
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
