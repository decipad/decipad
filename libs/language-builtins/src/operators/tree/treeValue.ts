// eslint-disable-next-line no-restricted-imports
import { serializeType, type Type, Value } from '@decipad/language-types';
import { Unknown, type Result } from '@decipad/language-interfaces';
import { type FullBuiltinSpec, type BuiltinContextUtils } from '../../types';
import { applyTableFilters } from './applyTableFilters';
import { applyTableFunctions } from './applyTableFunctions';
import { makeRecursiveTreeValue } from './makeRecursiveTreeValue';
import {
  computeBackendSingleton,
  deserializeResult,
  serializeResult,
} from '@decipad/compute-backend-js';
import { getInstanceof } from '@decipad/utils';

const makeTreeValue = async (
  ctx: BuiltinContextUtils,
  root: Result.OneResult,
  rootAggregation: Result.Result | undefined,
  _table: Value.Table,
  tableType: Type,
  filters: Type | undefined,
  roundings: Type | undefined,
  aggregations?: Type
): Promise<Value.Tree> => {
  let table = filters ? await applyTableFilters(ctx, _table, filters) : _table;
  table = roundings ? await applyTableFunctions(ctx, table, roundings) : table;
  return makeRecursiveTreeValue(
    table,
    root,
    rootAggregation,
    1,
    table,
    tableType,
    aggregations,
    ctx
  );
};

export const wasmTreeValue: FullBuiltinSpec['fnValuesNoAutomap'] = async (
  [table],
  [tableType, _filters, _roundings, _aggregations],
  _ctx
) => {
  debugger;
  const serializedResult = await serializeResult({
    type: serializeType(tableType),
    value: await table.getData(),
  });

  const serializedTree =
    computeBackendSingleton.computeBackend.tree(serializedResult);

  const tree = deserializeResult(
    serializedTree as any
  ) as Result.Result<'tree'>;

  if (tree.type.kind !== 'tree') {
    throw new Error(':(');
  }

  return tree.value;
};

const useWasm = true;

export const treeValue: FullBuiltinSpec['fnValuesNoAutomap'] = async (
  ...args
) => {
  const [[table], [tableType, filters, roundings, aggregations], ctx] = args;

  if (useWasm) {
    return wasmTreeValue(...args);
  }

  return makeTreeValue(
    ctx,
    Unknown,
    undefined,
    getInstanceof(table, Value.Table),
    tableType,
    filters,
    roundings,
    aggregations
  );
};
