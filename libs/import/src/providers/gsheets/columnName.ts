// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore

import columnName from 'excel-column-name';

export const columnIndexToColumnName = (columnIndex: number) =>
  columnName(columnIndex) as string;
