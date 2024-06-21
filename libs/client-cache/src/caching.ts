/* eslint-disable no-console */
import md5 from 'md5';
import { canonicalize } from 'json-canonicalize';
import { type PromiseOrType } from '@decipad/utils';
// eslint-disable-next-line no-restricted-imports
import { createResizableArrayBuffer } from '@decipad/language-utils';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import { CachingConfig } from './types';
import { encodingToBuffer } from './encode';

const getArgsKey = (...args: Array<unknown>) =>
  `${globalThis.location.origin}/canonical/${encodeURIComponent(
    md5(canonicalize(args))
  )}`;

export const caching = <TValue extends object, TArgs extends Array<unknown>>(
  config: CachingConfig
) => {
  const cache = globalThis.caches.open('decipad');

  const encodeToBuffer = encodingToBuffer({
    rootValueKeys: config.rootValueKeys,
  });
  const encode = async (value: TValue): Promise<Response> => {
    const buffer = createResizableArrayBuffer();
    const dataView = new Value.GrowableDataView(buffer);
    const length = await encodeToBuffer(value, buffer, dataView, 0);
    return new Response(dataView.seal(length));
  };

  const decode = async (cachedResponse: Response): Promise<TValue> => {};

  return (gen: (...args: TArgs) => PromiseOrType<TValue>) =>
    async (...args: TArgs): Promise<TValue> => {
      const key = `${config.name}:${getArgsKey(args)}`;
      const response = await (await cache).match(key);
      if (response) {
        return decode(response);
      }
      const value = await gen(...args);
      encode(value)
        .then(async (encodedValue) => {
          (await cache)
            .put(key, encodedValue)
            .then(() => {
              console.log('Cached value');
            })
            .catch((err) => {
              console.error('Failed to cache value', err);
            });
        })
        .catch((err) => {
          console.error('Failed to cache value', err);
        });
      return value;
    };
};
