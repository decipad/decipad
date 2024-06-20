export type CachingConfig<T extends object> = {
  keys: Array<keyof T>;
};
