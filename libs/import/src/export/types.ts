export interface StringResult {
  type: 'string';
  value: string;
}

export interface BooleanResult {
  type: 'boolean';
  value: boolean;
}

export interface NumberResult {
  type: 'number';
  value: number;
  unit: string | null;
}

export interface ColumnResult {
  type: 'column';
  value: Array<Result>;
}

export interface TableResult {
  type: 'table';
  value: Array<ColumnResult>;
}

export type Result =
  | StringResult
  | BooleanResult
  | NumberResult
  | TableResult
  | ColumnResult;

export interface ExportedResult {
  // Block ID
  id: string;
  varName: string;
  result: Result;
}
