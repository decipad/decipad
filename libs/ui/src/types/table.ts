import { SerializedType } from '@decipad/language';

type FilledInCellType =
  | Extract<SerializedType, { kind: 'number' }>
  | Extract<SerializedType, { kind: 'string' }>
  | Extract<SerializedType, { kind: 'date' }>;

type FormulaCellType = { kind: 'formula'; source: string };

export type TableCellType = FormulaCellType | FilledInCellType;

interface FilledInColumn {
  columnKind: 'filled-in';
  columnName: string;
  cells: string[];
  cellType: TableCellType;
}
export interface FormulaColumn {
  columnKind: 'formula';
  columnName: string;
  cells: null;
  cellType: FormulaCellType;
}

export type TableColumn = FormulaColumn | FilledInColumn;

export interface TableData {
  variableName: string;
  columns: TableColumn[];
}
