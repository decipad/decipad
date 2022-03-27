import { SerializedUnits } from '@decipad/language';
import { noop } from '@decipad/utils';
import { Children, FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { EditableTableHeader, Table } from '..';
import {
  AddTableRowButton,
  EditableTableCaption,
  TableHeaderRow,
} from '../../molecules';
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
  onAddColumn,
  onAddRow,
  onChangeCaption,
  onChangeColumnName = noop,
  onChangeColumnType = noop,
  onRemoveColumn = noop,
  parseUnit,
  columns,
  children,
}: EditorTableProps): ReturnType<FC> => {
  return (
    <div css={etStyle}>
      <Table>
        <EditableTableCaption
          value={variableName}
          onChange={onChangeCaption}
          readOnly={readOnly}
        />
        <thead>
          <colgroup>
            {columns.map((col, index) => (
              <col
                key={index}
                style={col?.width ? { width: col.width } : undefined}
              />
            ))}
          </colgroup>
          <TableHeaderRow onAddColumn={onAddColumn} readOnly={readOnly}>
            {columns.map((col, columnIndex) => {
              return (
                <EditableTableHeader
                  onChangeColumnType={(newType) => {
                    onChangeColumnType(columnIndex, newType);
                  }}
                  key={columnIndex}
                  type={col.cellType}
                  value={col.name}
                  onChange={(newColumnName) =>
                    onChangeColumnName(columnIndex, newColumnName)
                  }
                  onRemoveColumn={() => onRemoveColumn(columnIndex)}
                  parseUnit={parseUnit}
                  readOnly={readOnly}
                />
              );
            })}
          </TableHeaderRow>
        </thead>
        <tbody>{Children.toArray(children).slice(1)}</tbody>
        <tfoot contentEditable={false}>
          <AddTableRowButton colSpan={columns.length + 1} onAddRow={onAddRow} />
        </tfoot>
      </Table>
    </div>
  );
};
