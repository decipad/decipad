import { Result, SerializedUnits } from '@decipad/language';
import { noop } from '@decipad/utils';
import { FC } from 'react';
import { css } from '@emotion/react';
import { EditableTableHeader, Table } from '..';
import {
  AggregateTableData,
  AddTableRowButton,
  EditableTableCaption,
  EditableTableData,
  RemoveTableRowButton,
  TableHeaderRow,
  TableRow,
} from '../../molecules';
import {
  Aggregation,
  TableCellType,
  TableColumn,
  TableColumnKind,
  TableData,
} from '../../types';
import { blockAlignment } from '../../styles';
import { TableData as TD } from '../../atoms';

const alwaysTrue = () => true;

const etStyle = css({
  maxWidth: blockAlignment.editorTable.desiredWidth,
  margin: 'auto',
  marginBottom: '8px',
  paddingBottom: '6px',
});

interface EditorTableProps {
  readonly readOnly?: boolean;
  readonly value: TableData;

  readonly formatValue?: (column: TableColumn, text: string) => string;
  readonly parseUnit?: (value: string) => Promise<SerializedUnits | null>;
  readonly aggregateColumn: <
    K extends TableColumnKind,
    A extends Aggregation<K>
  >(
    column: TableColumn<K>,
    aggregation: A
  ) => Promise<Result>;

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
  readonly onChangeCell?: (
    columnIndex: number,
    rowIndex: number,
    newValue: string
  ) => void;
  readonly onRemoveColumn?: (columnIndex: number) => void;
  readonly onRemoveRow?: (rowIndex: number) => void;
  readonly onValidateCell?: (column: TableColumn, value: string) => boolean;
}

export const EditorTable: FC<EditorTableProps> = ({
  readOnly = false,
  value,

  formatValue = (_, text) => text,
  parseUnit,
  aggregateColumn,

  onAddColumn,
  onAddRow,
  onChangeCaption,
  onChangeColumnName = noop,
  onChangeColumnType = noop,
  onChangeCell = noop,
  onRemoveColumn = noop,
  onRemoveRow = noop,
  onValidateCell = alwaysTrue,
}: EditorTableProps): ReturnType<FC> => {
  const tableLength = value.columns[0].cells.length;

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
                  key={columnIndex}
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
                rightGutter={
                  <TD>
                    <RemoveTableRowButton
                      onRemove={() => {
                        onRemoveRow(rowIndex);
                      }}
                    />
                  </TD>
                }
              >
                {value.columns.map((column, colIndex) => {
                  return (
                    <EditableTableData
                      key={colIndex}
                      format={(text) => formatValue(column, text)}
                      value={column.cells[rowIndex]}
                      onChange={(newValue) => {
                        onChangeCell(colIndex, rowIndex, newValue);
                      }}
                      validate={(newValue) => onValidateCell(column, newValue)}
                    />
                  );
                })}
              </TableRow>
            );
          })}
        </tbody>
        <tfoot>
          <AddTableRowButton
            colSpan={value.columns.length + 1}
            onAddRow={onAddRow}
          />
          <TableRow rightGutter={<td></td>}>
            {value.columns.map((column, colIndex) => {
              return (
                <AggregateTableData
                  key={colIndex}
                  aggregateFunctions={column.aggregations}
                  aggregate={(fn) => aggregateColumn(column, fn)}
                />
              );
            })}
          </TableRow>
        </tfoot>
      </Table>
    </div>
  );
};
