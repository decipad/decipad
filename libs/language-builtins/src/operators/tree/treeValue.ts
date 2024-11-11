// eslint-disable-next-line no-restricted-imports
import {
  buildResult,
  materializeOneResult,
  serializeType,
  type Type,
  Value,
} from '@decipad/language-types';
import { getInstanceof } from '@decipad/utils';
import type { Result } from '@decipad/language-interfaces';
import { Unknown } from '@decipad/language-interfaces';
import type { AggregationIds } from '@decipad/language-aggregations';
import { type FullBuiltinSpec, type BuiltinContextUtils } from '../../types';
import {
  deserializeResult,
  serializeResult,
  build_tree,
  type Aggregations,
} from '@decipad/compute-backend-js';

const makeTreeValue = async (
  ctx: BuiltinContextUtils,
  root: Result.OneResult,
  rootAggregation: Result.Result | undefined,
  table: Value.Table,
  tableType: Type,
  filters: Value.Table | undefined,
  roundings: Value.Table | undefined,
  aggregations?: Value.Table
): Promise<Value.Tree> => {
  // let table = filters ? await applyTableFilters(ctx, _table, filters) : _table;
  // table = roundings ? await applyTableFunctions(ctx, table, roundings) : table;
  console.log('Hello');
  console.log('table:', table);
  console.log('typeof root: ', typeof root);
  console.log('root:', root);
  console.log('aggregations:');
  console.log({ tableType, ctx });
  // const tree = await makeRecursiveTreeValue(
  //  table,
  //  root,
  //  rootAggregation,
  //  1,
  //  table,
  //  tableType,
  //  aggregations,
  //  ctx
  // );
  const aggValues =
    aggregations &&
    ((await materializeOneResult(
      aggregations.getData()
    )) as Result.ResultMaterializedTable);

  const aggTable: Record<string, any> = {};
  if (aggValues) {
    let i = 0;
    for (const col of aggregations.columnNames) {
      aggTable[col] = aggValues[i][0];
      i++;
    }
  }

  const aggs = table.columnNames.map((col) => aggToWasm(aggTable[col]));

  console.log({ aggTable, aggs });
  console.log({ colNames: table.columnNames });

  const wasm_tree = build_tree(
    await serializeResult(
      buildResult(serializeType(tableType), await table.getData())
    ),
    {
      aggregations: aggs,
    }
  );
  const tree = deserializeResult(wasm_tree as any);
  console.log({ tree });
  if (tree.type.kind !== 'tree') throw new Error('return type is not tree');
  const newTree = tree.value as Result.ResultTree;
  return newTree;
};

const aggToWasm = (agg: AggregationIds): Aggregations | undefined => {
  switch (agg) {
    case 'number:sum':
    case 'number:max':
    case 'number:max':
    case 'number:min':
    case 'number:span':
    case 'number:average':
    case 'string:count':
      return agg;
    case 'string:count-unique':
    case 'number:count-unique':
      return 'count-unique';
    default:
      return undefined;
  }
};

export const treeValue: FullBuiltinSpec['fnValuesNoAutomap'] = async (
  [table, filters, roundings, aggregations],
  [tableType],
  ctx
) => {
  const treeValue = await makeTreeValue(
    ctx,
    Unknown,
    undefined,
    getInstanceof(table, Value.Table),
    tableType,
    filters && getInstanceof(filters, Value.Table),
    roundings && getInstanceof(roundings, Value.Table),
    getInstanceof(aggregations, Value.Table)
  );

  return treeValue;
};
