import type { Path } from 'slate';
import type { CellValueType, AnyElement } from '@decipad/editor-types';
import { Result } from '@decipad/remote-computer';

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
    cellProps: CellProps
  ) => JSX.Element;

  // Control how the modal text editor is rendered
  useRenderAboveTextEditor?: (
    children: React.ReactNode,
    cellTextEditingProps: CellTextEditingProps
  ) => JSX.Element;
};

// Pipeable options must have the form (value: T, ...rest) => T
export type PipeableCellPluginOptions =
  | (keyof CellPlugin & 'useEditable')
  | 'useTransformValue'
  | 'useTextAlign'
  | 'useRenderAboveReadOnly'
  | 'useRenderAboveTextEditor';

interface UseDropDownConsumerResults {
  result: Result.Result | undefined;
  options: Array<{
    id: string;
    value: string;
  }>;
}

export interface CellProps {
  isTableFrozen: boolean;
  element?: AnyElement;
  path: Path;
  cellType?: CellValueType;
  plugins: CellPlugin[];
  value: string;
  onChange?: (value: string) => void;
  onConvertToFormula?: () => void;

  // Only present when cellType.kind === 'dropdown'
  dropdownOptions?: UseDropDownConsumerResults;
}

export interface CellTextEditingProps {
  cellProps: CellProps;
  value: string;
  onChange: (value: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
}
