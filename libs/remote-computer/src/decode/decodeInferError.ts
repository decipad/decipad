import type { IInferError } from '@decipad/language-interfaces';
import { decodeErrorSpec } from './decodeErrorSpec';

export const decodeInferError = (error: IInferError): IInferError => {
  return {
    ...error,
    spec: decodeErrorSpec(error.spec),
  };
};
