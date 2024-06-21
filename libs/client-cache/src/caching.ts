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
import { PROTOCOL_VERSION } from './constants';
import { decodeFromBuffer } from './decode';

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
    let offset = 0;
    dataView.setUint8(offset, PROTOCOL_VERSION);
    offset += 1;
    offset += 2; // Skip the length
    const [length, keyCount] = await encodeToBuffer(
      value,
      buffer,
      dataView,
      offset
    );
    dataView.setUint16(1, keyCount);
    return new Response(dataView.seal(length));
  };

  const decode = async (cachedResponse: Response): Promise<TValue> => {
    const buffer = await cachedResponse.arrayBuffer();
    const dataView = new DataView(buffer);
    let offset = 0;
    const protocolVersion = dataView.getUint8(offset);
    offset += 1;
    if (protocolVersion !== PROTOCOL_VERSION) {
      throw new TypeError(
        `Protocol version mismatch. Expected ${PROTOCOL_VERSION}, got ${protocolVersion}`
      );
    }
    return decodeFromBuffer<TValue>(dataView, offset);
  };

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
