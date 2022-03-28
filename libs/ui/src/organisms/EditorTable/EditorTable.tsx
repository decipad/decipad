import { SerializedUnits } from '@decipad/language';
import { Children, FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { Table } from '..';
import { AddTableRowButton, EditableTableCaption } from '../../molecules';
import { TableCellType, TableColumn } from '../../types';

const etStyle = css({
  marginBottom: '8px',
  paddingBottom: '6px',
});

interface Column {
  width: number | undefined;
  name: string;
  cellType: TableColumn['cellType'];
}

interface EditorTableProps {
  readOnly?: boolean;
  variableName: string;
  readonly onAddColumn?: () => void;
  readonly onAddRow?: () => void;
  readonly onChangeCaption?: (newValue: string) => void;
  readonly onChangeColumnName?: (
    columnIndex: number,
    newColumnName: string
  ) => void;
  readonly onChangeColumnType?: (
    columnIndex: number,
    newType: TableCellType
  ) => void;
  readonly onRemoveColumn?: (columnIndex: number) => void;
  readonly onRemoveRow?: (rowIndex: number) => void;
  readonly onValidateCell?: (column: TableColumn, value: string) => boolean;
  readonly parseUnit?: (value: string) => Promise<SerializedUnits | null>;
  readonly columns: Column[];
  readonly children: ReactNode;
}

export const EditorTable: FC<EditorTableProps> = ({
  readOnly = false,
  variableName,
  onAddRow,
  onChangeCaption,
  columns,
  children,
}: EditorTableProps): ReturnType<FC> => {
  const [thead, ...tbody] = Children.toArray(children);
  return (
    <div css={etStyle}>
      <Table>
        <EditableTableCaption
          value={variableName}
          onChange={onChangeCaption}
          readOnly={readOnly}
        />
        <thead>{thead}</thead>
        <tbody>{tbody}</tbody>
        <tfoot contentEditable={false}>
          <AddTableRowButton colSpan={columns.length + 1} onAddRow={onAddRow} />
        </tfoot>
      </Table>
    </div>
  );
};
