import { AnyMapping, anyMappingToMap, getDefined } from '@decipad/utils';

export class ParentMap<T> implements Map<string, T> {
  private readonly map = new Map<string, T>();
  private readonly parent: ParentMap<T> | undefined;
  private readonly globalCache?: ParentMap<T>;

  constructor(parent?: ParentMap<T>, initial?: AnyMapping<T>) {
    this.parent = parent;
    this.map = anyMappingToMap(initial ?? new Map());
    this.globalCache = parent?.globalCache;
  }

  getGlobal(): ParentMap<T> {
    return this.globalCache ?? this;
  }

  isGlobal(): boolean {
    return this.parent === undefined;
  }

  get(key: string): T | undefined {
    if (this.map.has(key)) return this.map.get(key);
    if (this.parent) return this.parent.get(key);
    return undefined;
  }

  getOwn(key: string): T | undefined {
    return this.map.get(key);
  }

  set(key: string, value: T): this {
    this.map.set(key, value);
    return this;
  }

  has(key: string): boolean {
    return this.map.has(key) || (this.parent && this.parent.has(key)) || false;
  }

  hasOwn(key: string): boolean {
    return this.map.has(key);
  }

  delete(key: string): boolean {
    return this.map.delete(key);
  }

  clear(): void {
    this.map.clear();
  }

  *entries(): IterableIterator<[string, T]> {
    for (const [key, value] of this.map.entries()) yield [key, value];
    if (this.parent) yield* this.parent.entries();
  }

  *keys(): IterableIterator<string> {
    for (const [key] of this.entries()) yield key;
  }

  *values(): IterableIterator<T> {
    for (const [, value] of this.entries()) yield value;
  }

  forEach(
    callbackfn: (value: T, key: string, map: Map<string, T>) => void,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    thisArg?: any
  ): void {
    for (const [key, value] of this.entries())
      callbackfn.call(thisArg, value, key, this);
  }

  get [Symbol.toStringTag]() {
    return 'ParentMap';
  }

  [Symbol.iterator](): IterableIterator<[string, T]> {
    return this.entries();
  }

  get size(): number {
    return this.map.size + (this.parent ? this.parent.size : 0);
  }

  pop(): ParentMap<T> {
    return getDefined(this.parent);
  }

  push(initial?: AnyMapping<T>): ParentMap<T> {
    return new ParentMap(this, initial);
  }
}
