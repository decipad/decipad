import type { Value } from '@decipad/language-interfaces';
import type { ColumnLikeValue } from './ColumnLike';

export interface TableValue extends Value.Value {
  columns: ColumnLikeValue[];
  columnNames: string[];
  tableRowCount(): Promise<number | undefined>;
  getColumn(name: string): ColumnLikeValue;
}
