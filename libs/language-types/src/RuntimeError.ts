import type { InferError } from './InferError';

export class RuntimeError extends Error {
  public inferError: InferError | undefined;

  constructor(message: string | InferError) {
    if (typeof message === 'string') {
      super(message);
    } else {
      console.warn('Type error', message);
      super('Type error');
      this.inferError = message;
    }
  }
}
