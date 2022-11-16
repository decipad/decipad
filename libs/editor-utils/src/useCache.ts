import { MyElement } from '@decipad/editor-types';
import { useEffect, useMemo, useState } from 'react';

interface UseCacheProps<E extends MyElement, V> {
  element: E;
  value: V | undefined;
  deleted: boolean;
  cacheKey?: string;
}

const fetchValue = (key: string) => {
  try {
    const serializedValue = localStorage.getItem(key);
    if (serializedValue) {
      return JSON.parse(serializedValue);
    }
  } catch (err) {
    console.error('Error fetching value:', err);
  }
};

const saveValue = <V>(key: string, value: V): void => {
  try {
    const serializedValue = JSON.stringify(value);
    localStorage.setItem(key, serializedValue);
  } catch (err) {
    console.error('Error storing value:', err);
  }
};

export const useCache = <E extends MyElement, V>({
  element,
  value,
  deleted,
  cacheKey = 'cache',
}: UseCacheProps<E, V>): V | undefined => {
  const [cachedValue, setCachedValue] = useState(() => value);

  const fullCacheKey = useMemo(
    () => `${element.id}:${cacheKey}`,
    [cacheKey, element.id]
  );
  useEffect(() => {
    if (deleted) {
      localStorage.removeItem(fullCacheKey);
    }
  }, [deleted, fullCacheKey]);

  useEffect(() => {
    // fetch the value
    if (!cachedValue) {
      setCachedValue(fetchValue(fullCacheKey));
    }
  }, [cachedValue, fullCacheKey]);

  useEffect(() => {
    if (value) {
      setCachedValue(value);
      requestAnimationFrame(() => {
        saveValue(fullCacheKey, value);
      });
    }
  }, [fullCacheKey, value]);

  useEffect(() => {
    if (cachedValue && deleted) {
      localStorage.removeItem(fullCacheKey);
    }
  });

  return cachedValue;
};
