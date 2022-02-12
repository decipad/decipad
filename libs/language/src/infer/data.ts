import { getDefined } from '@decipad/utils';
import { DataTable, toInternalType } from '../data/DataTable';
import { Type, build as t } from '../type';

export async function inferData(
  indexName: string | null,
  data: DataTable
): Promise<Type> {
  const columnTypes: Type[] = [];
  const columnNames: string[] = [];

  for (let colIndex = 0; colIndex < data.numCols; colIndex += 1) {
    const column = getDefined(data.getChildAt(colIndex));
    const columnType: Type = toInternalType(column.type.toString());
    columnTypes.push(columnType);
    const columnMeta = data.schema.fields[colIndex];
    columnNames.push(columnMeta.name);
  }

  return t.table({
    indexName,
    length: data.numRows,
    columnTypes,
    columnNames,
  });
}
