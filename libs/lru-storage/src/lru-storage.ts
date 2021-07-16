export class LRUStorage implements Storage {
  private store: Storage;

  constructor(extendsStore: Storage = global.localStorage) {
    this.store = extendsStore;
  }

  get length(): number {
    return this.store.length;
  }

  setItem(key: string, value: string) {
    return this.store.setItem(key, value);
  }

  getItem(key: string) {
    return this.store.getItem(key);
  }

  removeItem(key: string) {
    this.store.removeItem(key);
  }

  clear() {
    this.store.clear();
  }

  key(n: number): string | null {
    return this.store.key(n);
  }
}
