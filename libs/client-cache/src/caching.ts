import { type PromiseOrType } from '@decipad/utils';
import { canonicalize } from 'json-canonicalize';
import { CachingConfig } from './types';
import md5 from 'md5';

const getArgsKey = (...args: Array<unknown>) =>
  `${location.origin}/canonical/${md5(canonicalize(args))}`;

export const caching = <TValue extends object, TArgs extends Array<unknown>>(
  config: CachingConfig<TValue>
) => {
  const cache = globalThis.caches.open('decipad');

  const encode = async (value: TValue): Promise<Response> => {};
  const decode = async (cachedResponse: Response): Promise<TValue> => {};

  return (gen: (...args: TArgs) => PromiseOrType<TValue>) =>
    async (...args: TArgs): Promise<TValue> => {
      const key = getArgsKey(args);
      const response = await (await cache).match(key);
      if (response) {
        return decode(response);
      }
      const value = await gen(...args);
      encode(value).then(async (encodedValue) => {
        (await cache).put(key, encodedValue);
      });
      return value;
    };
};
