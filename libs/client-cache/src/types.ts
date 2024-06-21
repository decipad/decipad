import { PromiseOrType } from '@decipad/utils';

export interface EncodeToBufferOptions {
  rootValueKeys: Array<string>;
}

export interface CachingConfig<TEncodedValue, TDecodedValue> {
  name: string;
  rootValueKeys: Array<string>;
  encode: (value: TDecodedValue) => PromiseOrType<TEncodedValue>;
  decode: (value: TEncodedValue) => PromiseOrType<TDecodedValue>;
}
