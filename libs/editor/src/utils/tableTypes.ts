import { ELEMENT_TABLE } from '@udecode/plate';

export interface InteractiveTable {
  type: typeof ELEMENT_TABLE;
  id: string;
  children: AnyRow[];
}

export type AnyRow = TitleTR | DataTR | ColumnNamesTR;

// Table header
export interface TitleTR {
  type: 'tr';
  id?: string;
  attributes?: { isTitle: true };
  children: InteractiveTableHeadingTH[];
}
export interface InteractiveTableHeadingTH {
  type: 'th';
  id?: string;
  attributes?: { title?: boolean };
  children: [{ text: string }];
}

// Column names
export interface ColumnNamesTR {
  type: 'tr';
  id?: string;
  attributes?: { isColumnNames: true };
  children: InteractiveTableColumnNamesTH[];
}
export interface InteractiveTableColumnNamesTH {
  type: 'th';
  id?: string;
  attributes?: { title?: boolean };
  children: [{ text: string }];
}

// Table data
export interface DataTR {
  type: 'tr';
  id?: string;
  attributes?: { isColumnNames?: boolean };
  children: InteractiveTableTD[];
}
export interface InteractiveTableTD {
  type: 'td';
  id?: string;
  children: [{ text: string }];
}

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
export function isDataTr(row: any): row is DataTR {
  return (
    row?.type === 'tr' &&
    !row.attributes?.isTitle &&
    !row.attributes?.isColumnNames
  );
}

export function isTitleTr(row: any): row is TitleTR {
  return row != null && row.type === 'tr' && (row as any).attributes?.isTitle;
}

export function isColumnNamesTr(row: any): row is ColumnNamesTR {
  return (
    row != null && row.type === 'tr' && (row as any).attributes?.isColumnNames
  );
}

export function isInteractiveTable(block: any): block is InteractiveTable {
  return block?.type === ELEMENT_TABLE && Array.isArray(block.children);
}

export const isAnyRow = (row: any): row is AnyRow =>
  isTitleTr(row) || isColumnNamesTr(row) || isDataTr(row);

/* eslint-enable @typescript-eslint/no-explicit-any */
/* eslint-enable @typescript-eslint/explicit-module-boundary-types */

export const rowToStringType = (
  row: AnyRow
): 'title' | 'columnNames' | 'data' => {
  if (isTitleTr(row)) return 'title';
  if (isColumnNamesTr(row)) return 'columnNames';
  if (isDataTr(row)) return 'data';

  /* istanbul ignore next */
  throw new Error('panic: cannot be this kind of row');
};
