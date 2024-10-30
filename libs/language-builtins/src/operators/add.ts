// eslint-disable-next-line no-restricted-imports

import { overloadBuiltin } from '../overloadBuiltin';
import { dateOverloads } from '../dateOverloads';
import type { FullBuiltinSpec } from '../types';
import { binopFunctor } from '../utils/binopFunctor';
import { binOpBuiltinForUniversalEval } from '../utils/binopBuiltinForUniversalEval';
import { computeBackendSingleton } from '@decipad/compute-backend-js';
import { wasmUniversalBinopEval } from '../utils/wasmUniversalBinopEval';

const addUniversalEval = wasmUniversalBinopEval((...args) =>
  computeBackendSingleton.computeBackend.add_results(...args)
);

export const add: FullBuiltinSpec = overloadBuiltin(
  '+',
  2,
  [
    ...binOpBuiltinForUniversalEval({
      primitiveFunctor: binopFunctor,
      primitiveReverseFunctor: binopFunctor,
      universalEval: addUniversalEval,
    }),
    ...dateOverloads['+'],
  ],
  'infix'
);
