import type { IInferError } from '@decipad/language-interfaces';
import { encodeErrorSpec } from './encodeErrorSpec';

export const encodeInferError = (error: IInferError): IInferError => {
  return {
    ...error,
    spec: encodeErrorSpec(error.spec),
  };
};
