import { Value } from './types';
import { Unknown } from './Unknown';

export interface GetAsyncDataProps {
  offset: number;
  maxSize?: number;
}

export class ExternalValue implements Value {
  getData() {
    return Unknown;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  protected internalGetAsyncData(_offset: number, _maxSize: number) {
    throw new Error('internalGetAsyncData is not implemented');
  }

  getAsyncData(
    { offset, maxSize = Infinity }: GetAsyncDataProps = { offset: 0 }
  ) {
    return this.internalGetAsyncData(offset, maxSize);
  }
}
