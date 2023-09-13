import { Result, SerializedType, SerializedTypeKind } from '@decipad/computer';
import { AnyElement, SimpleTableCellType } from '@decipad/editor-types';
import { DragEvent, ReactNode, RefObject } from 'react';

export interface DragCellData {
  tableName: string;
  columnName: string;
  cellValue: string;
}

export type ResultPrecision = 'automatic' | 'precise' | 'financial';

export interface CodeResultProps<T extends SerializedTypeKind>
  extends Result.Result<T> {
  readonly parentType?: SerializedType;
  readonly variant?: 'block' | 'inline';
  readonly onDragStartCell?: (
    data: DragCellData,
    options: { previewRef?: RefObject<Element>; result: Result.Result }
  ) => (e: DragEvent<HTMLDivElement>) => void;
  readonly onDragEnd?: (e: DragEvent<HTMLDivElement>) => void;
  readonly tooltip?: boolean;
  readonly precision?: ResultPrecision;
  readonly isLiveResult?: boolean;
  readonly isNotEditable?: boolean;
  readonly firstTableRowControls?: ReactNode;
  readonly onChangeColumnType?: (
    columnIndex: number,
    type?: SimpleTableCellType
  ) => void;
  readonly element?: AnyElement;
}
