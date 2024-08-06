import type { Result, Value } from '@decipad/language-interfaces';
import { PromiseOrType, getInstanceof } from '@decipad/utils';
import { GeneratorTable } from './GeneratorTable';
import { Table } from './Table';

export interface TableValue extends Value.Value {
  columns: Value.ColumnLikeValue[];
  columnNames: string[];
  tableRowCount(): Promise<number | undefined>;
  getColumn(name: string): Value.ColumnLikeValue;
  meta: Result.ResultMetadataColumn;
  mapColumns(
    mapFn: (
      col: Value.ColumnLikeValue,
      index: number
    ) => PromiseOrType<Value.ColumnLikeValue>
  ): Promise<TableValue>;
}

export const isTableValue = (
  v: Value.Value | undefined | null
): v is Value.TableValue =>
  (v instanceof Table || v instanceof GeneratorTable) &&
  v.columnNames != null &&
  v.columns != null;

export const getTableValue = (v: unknown): Value.TableValue =>
  v instanceof Table
    ? getInstanceof(v, Table)
    : getInstanceof(v, GeneratorTable);
