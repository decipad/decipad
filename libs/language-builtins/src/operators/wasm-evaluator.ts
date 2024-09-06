import { Result, Value as ResultValue } from '@decipad/language-interfaces';
import { Evaluator } from '../types';
import { deserializeResult } from '@decipad/compute-backend-js';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import { SerializedResult } from 'libs/compute-backend-js/src/serializableResult';

export const createWasmEvaluator =
  (
    wasmFunction: (id: string) => SerializedResult,
    last: (result: Result.Result) => ResultValue.Value,
    jsEvaluator: Evaluator
  ): Evaluator =>
  async (...args) => {
    const value = args[0][0];
    const wasmId = await Value.getWasmId(value);

    if (wasmId != null) {
      console.log('Calling straight to wasm: ', wasmId);
      const wasmRes = wasmFunction(wasmId);
      const deserializedResult = deserializeResult(wasmRes);
      return last(deserializedResult);
    }

    return jsEvaluator(...args);
  };
