/* eslint-disable import/no-relative-packages */
/* eslint-disable no-underscore-dangle */
// eslint-disable-next-line import/no-relative-packages, camelcase
import { ComputeBackend, console_hook } from './wasm/compute_backend';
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

export { Kind } from './wasm/compute_backend';
