// eslint-disable-next-line no-restricted-imports
import { Result, Type, Unknown, Value } from '@decipad/language-types';
import { getInstanceof } from '@decipad/utils';
import { FullBuiltinSpec } from '../../interfaces';
import { BuiltinContextUtils } from '../../types';
import { applyTableFilters } from './applyTableFilters';
import { applyTableFunctions } from './applyTableFunctions';
import { makeRecursiveTreeValue } from './makeRecursiveTreeValue';

const makeTreeValue = async (
  ctx: BuiltinContextUtils,
  root: Result.OneResult,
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
    1,
    table,
    tableType,
    aggregations,
    ctx
  );
};

export const treeValue: FullBuiltinSpec['fnValuesNoAutomap'] = async (
  [table],
  [tableType, filters, roundings, aggregations],
  ctx
) => {
  return makeTreeValue(
    ctx,
    Unknown,
    getInstanceof(table, Value.Table),
    tableType,
    filters,
    roundings,
    aggregations
  );
};
