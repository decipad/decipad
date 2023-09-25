import type { Range, Path } from 'slate';
import type { CellValueType, TableHeaderElement, TableCellElement } from '@decipad/editor-types';
import { DECORATION_CELL_UNIT } from './constants';

export interface DecorationCellUnit extends Range {
  [DECORATION_CELL_UNIT]: true;
  unitString: string;
}

export interface DragColumnItem {
  id: string;
  type?: string;
}

export type ColumnDndDirection = undefined | 'left' | 'right';

export interface TotalAggregationExpressions {
  sum: string;
}

export interface DropdownOption {
  id: string;
  value: string;
  focused: boolean;
}

export interface TableColumn {
  blockId: string;
  name: string;
  cellType: CellValueType;
  width: number | undefined;
}

export interface TableInfo {
  name: string;
  columns: TableColumn[];
  headers: TableHeaderElement[];
  rowCount: number;
}

export type CellPlugin = {
  // Determine whether the plugin is active
  query: (cellType?: CellValueType) => boolean;

  // Use a custom component to render the cell (defaults to modal editor)
  customCell?: React.ComponentType<CellProps>;

  // Should the cell be editable?
  useEditable?: (editable: boolean, props: CellProps) => boolean;

  // Transform the modal read-only value
  useTransformValue?: (value: string, cellProps: CellProps) => string;

  // Set the text-align of the modal read-only value
  useTextAlign?: (
    align: React.CSSProperties['textAlign'],
    cellProps: CellProps
  ) => React.CSSProperties['textAlign'];

  // Control how the modal read-only value is rendered
  useRenderAboveReadOnly?: (
    children: React.ReactNode,
    cellProps: CellProps,
  ) => React.ReactNode;

  // Control how the modal text editor is rendered
  useRenderAboveTextEditor?: (
    children: React.ReactNode,
    cellTextEditingProps: CellTextEditingProps,
  ) => React.ReactNode;
};

// Pipeable options must have the form (value: T, ...rest) => T
export type PipeableCellPluginOptions = keyof CellPlugin &
    'useEditable'
  | 'useTransformValue'
  | 'useTextAlign'
  | 'useRenderAboveReadOnly'
  | 'useRenderAboveTextEditor';

export interface CellProps {
  element: TableCellElement | TableHeaderElement;
  path: Path,
  cellType?: CellValueType,
  plugins: CellPlugin[];
  value: string;
  onChange: (value: string) => void;
}

export interface CellTextEditingProps {
  cellProps: CellProps;
  value: string;
  onChange: (value: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
  onConvertToFormula: () => void;
}
