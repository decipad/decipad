/* eslint-disable no-underscore-dangle */
// eslint-disable-next-line import/no-relative-packages
import { ComputeBackend } from './wasm/compute_backend';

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

console.log('this code is running!');
(globalThis as any).cbe = computeBackendSingleton;

export { computeBackendSingleton };
