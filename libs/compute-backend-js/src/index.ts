// eslint-disable-next-line import/no-relative-packages
import * as wasm from './wasm/compute_backend';

const computeBackend = new wasm.ComputeBackend();

export { computeBackend };
