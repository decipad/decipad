/* eslint-disable no-underscore-dangle */
// eslint-disable-next-line import/no-relative-packages
import { ComputeBackend } from './wasm/compute_backend';
<<<<<<< HEAD
import { serializeResult } from './serializableResult';
=======
import { serializeResultForRust } from './serializeResultForRust';
>>>>>>> main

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

<<<<<<< HEAD
export { computeBackendSingleton, serializeResult };
=======
export { computeBackendSingleton, serializeResultForRust };
>>>>>>> main
