/* eslint-disable import/no-relative-packages */
/* eslint-disable no-underscore-dangle */
// eslint-disable-next-line import/no-relative-packages, camelcase
import { ComputeBackend, console_hook, DeciType, Kind } from './wasm/compute_backend';
import { serializeResult, deserializeResult } from './serializableResult';

if (typeof window !== 'undefined') {
  // JS's runtime woes,
  // Type errors, a painful sight,
  // Soul's aching, my friend.
  try {
    console_hook();
  } catch {
    // in the live connect worker wasm.console_hook is not a function
  }
}

class ComputeBackendSingleton {
  private _computeBackend: ComputeBackend | undefined;

  get computeBackend() {
    if (!this._computeBackend) {
      this._computeBackend = new ComputeBackend();
    }
    return this._computeBackend;
  }
}

const computeBackendSingleton = new ComputeBackendSingleton();

export { computeBackendSingleton, serializeResult, deserializeResult };

export type { DeciType, Importer, ResultType } from './wasm/compute_backend';

const assert_never = (a: never): never => {
  return a;
}

export { Kind };
export const kindToDeciType = (kind: Kind): DeciType => {
  switch (kind) {
    case Kind.Number:
      return "number";
    case Kind.String:
      return "string";
    case Kind.Boolean:
      return "boolean";
    default:
      return assert_never(kind);
  }
}
