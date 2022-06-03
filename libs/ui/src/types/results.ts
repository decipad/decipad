import { Result, SerializedType, SerializedTypeKind } from '@decipad/computer';

export interface DragCellData {
  tableName: string;
  columnName: string;
  cell: string;
}

export interface CodeResultProps<T extends SerializedTypeKind>
  extends Result.Result<T> {
  readonly parentType?: SerializedType;
  readonly variant?: 'block' | 'inline';
  readonly onDragStartCell?: (
    data: DragCellData
  ) => (e: React.DragEvent<HTMLDivElement>) => void;
}
