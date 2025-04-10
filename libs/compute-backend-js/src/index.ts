/* eslint-disable camelcase */
/* eslint-disable import/no-relative-packages */
/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable import/no-mutable-exports */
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
  ComputeErrors,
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

// @ts-expect-error This is only used for tests, so we don't need to implement the entire interface.
class TestComputeBackend implements ComputeBackend {
  public returnColumns: ColumnsWithSize['columns'] = [];

  free(): void {}
  import_external_data_from_u8_arr(
    _data: Uint8Array,
    _importer: Importer,
    _options: ImportOptions,
  ): ColumnsWithSize {
    return {
      free() {},
      columns: this.returnColumns,
    };
  }

  release_external_data(_id: string): void {}
}

export class TestComputeBackendSingleton {
  public _computeBackend: TestComputeBackend | undefined;

  get computeBackend() {
    if (!this._computeBackend) {
      this._computeBackend = new TestComputeBackend();
    }
    return this._computeBackend;
  }

  public setReturnColumns(columns: ColumnsWithSize['columns']): void {
    this.computeBackend.returnColumns = columns;
  }
}

let computeBackendSingleton = new ComputeBackendSingleton();

/**
 * only use this method for setting a dummy compute backend.
 */
export const SET_COMPUTE_BACKEND_FOR_TESTS = (
  testComputeBackend: any = new TestComputeBackendSingleton(),
) => {
  computeBackendSingleton = testComputeBackend;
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

export const RustErrorToString: Record<ComputeErrors, string> = {
  [ComputeErrors.IncorrectType]: 'An incorrect type was provided',
  [ComputeErrors.UnknownId]:
    'Unknown ID, this table/column is potentially undefined',
  [ComputeErrors.InferError]:
    'An error occured whilst trying to infer the type',
  [ComputeErrors.JsonError]: 'There was an error processing the query data.',
};
