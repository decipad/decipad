import { FC } from 'react';
import { SerializedUnits } from '@decipad/language';
import { getDefined, noop } from '@decipad/utils';
import { css } from '@emotion/react';
import {
  AddTableRowButton,
  EditableTableCaption,
  EditableTableData,
  TableHeaderRow,
  TableRow,
} from '../../molecules';
import { EditableTableHeader, Table } from '..';
import { TableCellType, TableColumn, TableData } from '../../types';
import { TableData as NonEditableTableData } from '../../atoms';

const alwaysTrue = () => true;

const etStyle = css({
  marginBottom: '8px',
  paddingBottom: '6px',
});

interface EditorTableProps {
  readOnly?: boolean;
  value: TableData;
  readonly formatValue?: (column: TableColumn, text: string) => string;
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
  readonly validateCellType?: (type: TableCellType) => boolean;
  readonly onChangeCell?: (
    columnIndex: number,
    rowIndex: number,
    newValue: string
  ) => void;
  readonly onRemoveColumn?: (columnIndex: number) => void;
  readonly onRemoveRow?: (rowIndex: number) => void;
  readonly onValidateCell?: (column: TableColumn, value: string) => boolean;
  readonly parseUnit?: (value: string) => Promise<SerializedUnits | null>;
}

export const EditorTable = ({
  readOnly = false,
  value,
  formatValue = (_, text) => text,
  onAddColumn,
  onAddRow,
  onChangeCaption,
  onChangeColumnName = noop,
  onChangeColumnType = noop,
  onChangeCell = noop,
  onRemoveColumn = noop,
  onRemoveRow = noop,
  onValidateCell = alwaysTrue,
  validateCellType,
  parseUnit,
}: EditorTableProps): ReturnType<FC> => {
  const tableLength = getDefined(value.columns[0].cells).length;
  return (
    <div css={etStyle}>
      <Table>
        <EditableTableCaption
          value={value.variableName}
          onChange={onChangeCaption}
          readOnly={readOnly}
        />
        <thead>
          <TableHeaderRow onAddColumn={onAddColumn} readOnly={readOnly}>
            {value.columns.map((col, columnIndex) => {
              return (
                <EditableTableHeader
                  onChangeColumnType={(newType) => {
                    onChangeColumnType(columnIndex, newType);
                  }}
                  validateCellType={validateCellType}
                  key={columnIndex}
                  columnIndex={columnIndex}
                  type={col.cellType}
                  value={col.columnName}
                  onChange={(newColumnName) => {
                    onChangeColumnName(columnIndex, newColumnName);
                  }}
                  onRemoveColumn={() => {
                    onRemoveColumn(columnIndex);
                  }}
                  parseUnit={parseUnit}
                  readOnly={readOnly}
                />
              );
            })}
          </TableHeaderRow>
        </thead>
        <tbody>
          {Array.from({ length: tableLength }, (_, rowIndex) => {
            return (
              <TableRow
                key={rowIndex}
                onRemove={() => {
                  onRemoveRow(rowIndex);
                }}
                readOnly={readOnly}
              >
                {value.columns.map((column, colIndex) => {
                  if (column.cells != null) {
                    return (
                      <EditableTableData
                        key={colIndex}
                        format={(text) => formatValue(column, text)}
                        value={column.cells[rowIndex]}
                        onChange={(newValue) => {
                          onChangeCell(colIndex, rowIndex, newValue);
                        }}
                        validate={(newValue) =>
                          onValidateCell(column, newValue)
                        }
                        readOnly={readOnly}
                      />
                    );
                  }
                  return (
                    <NonEditableTableData>
                      <code>{column.cellType.source}</code>
                    </NonEditableTableData>
                  );
                })}
              </TableRow>
            );
          })}
        </tbody>
        {!readOnly && (
          <tfoot>
            <AddTableRowButton
              colSpan={value.columns.length + 1}
              onAddRow={onAddRow}
            />
          </tfoot>
        )}
      </Table>
    </div>
  );
};
