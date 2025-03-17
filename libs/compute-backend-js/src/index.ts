/* eslint-disable camelcase */
/* eslint-disable import/no-relative-packages */
/* eslint-disable no-underscore-dangle */
// eslint-disable-next-line import/no-relative-packages, camelcase
import {
  ComputeBackend,
  console_hook,
  build_tree,
  DateSpecificity,
  DeciType,
  Kind,
  ColumnsWithSize,
  Importer,
  ImportOptions,
} from './wasm/compute_backend';
import {
  serializeResult,
  deserializeResult,
  getDeserializeResultArg,
} from './serializableResult';
import { Specificity } from 'libs/language-interfaces/src/Time';
import {
  encodeResultToBuffer,
  decodeResultBuffer,
} from './serializableResult/full-binary-encoding';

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

// This is only used for tests, so we don't need to implement the entire interface.
// @ts-ignore
class TestComputeBackend implements ComputeBackend {
  free(): void {
    return;
  }
  import_external_data_from_u8_arr(
    _data: Uint8Array,
    _importer: Importer,
    _options: ImportOptions
  ): ColumnsWithSize {
    return {
      free() {},
      columns: [],
    };
  }

  release_external_data(_id: string): void {
    return;
  }
}

export class TestComputeBackendSingleton {
  private _computeBackend: TestComputeBackend | undefined;

  get computeBackend() {
    if (!this._computeBackend) {
      this._computeBackend = new TestComputeBackend();
    }
    return this._computeBackend;
  }

  free(): void {
    return;
  }
  import_external_data_from_u8_arr(
    _data: Uint8Array,
    _importer: Importer,
    _options: ImportOptions
  ): ColumnsWithSize {
    return {
      free() {},
      columns: [],
    };
  }
  release_external_data(_id: string): void {
    return;
  }
  insert_number_column_frac(
    _id: string,
    _nums: BigInt64Array,
    _dens: BigInt64Array
  ): void {
    return;
  }
}

let computeBackendSingleton = new ComputeBackendSingleton();

/**
 * only use this method for setting a dummy compute backend.
 */
export const SET_COMPUTE_BACKEND_FOR_TESTS = () => {
  computeBackendSingleton = new TestComputeBackendSingleton() as any;
};

export {
  computeBackendSingleton,
  serializeResult,
  deserializeResult,
  build_tree as buildTree,
  encodeResultToBuffer,
  decodeResultBuffer,
  getDeserializeResultArg,
};

export type {
  DeciType,
  Importer,
  ImportOptions,
  ResultType,
  Aggregations,
} from './wasm/compute_backend';

const assert_never = (a: never): never => {
  return a;
};

export { Kind };
export const kindToDeciType = (kind: Kind): DeciType => {
  switch (kind) {
    case Kind.Number:
      return { type: 'number' };
    case Kind.String:
      return { type: 'string' };
    case Kind.Boolean:
      return { type: 'boolean' };
    case Kind.Date:
      return { type: 'date', specificity: 'none' };
    case Kind.Error:
      return { type: 'error' };
    default:
      return assert_never(kind);
  }
};

export type { DateSpecificity };
export const dateSpecificityToWasm = (date: Specificity): DateSpecificity => {
  switch (date) {
    case 'undefined':
      return 'none';
    default:
      return date;
  }
};
export const dateSpecificityFromWasm = (date: DateSpecificity): Specificity => {
  switch (date) {
    case 'none':
      return 'undefined';
    default:
      return date;
  }
};
