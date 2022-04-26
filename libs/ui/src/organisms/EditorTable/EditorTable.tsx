import { SerializedUnits } from '@decipad/language';
import { noop } from '@decipad/utils';
import { FC, useState } from 'react';
import { css } from '@emotion/react';
import { EditableTableHeader, Table } from '..';
import {
  AddTableRowButton,
  EditableTableCaption,
  EditableTableData,
  TableHeaderRow,
  TableRow,
} from '../../molecules';
import { TableCellType, TableColumn, TableData } from '../../types';
import { blockAlignment } from '../../styles';
import { AvailableColor } from '../../primitives';
import { AvailableIcon, getIcon } from '../../icons/icons';

const alwaysTrue = () => true;

const etStyle = css({
  maxWidth: blockAlignment.editorTable.desiredWidth,
  margin: 'auto',
  marginBottom: '8px',
  paddingBottom: '6px',
});

const tableIconSizeStyles = css({
  display: 'grid',
  width: '20px',
  height: '20px',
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
  readonly onChangeCell?: (
    columnIndex: number,
    rowIndex: number,
    newValue: string
  ) => void;
  readonly onRemoveColumn?: (columnIndex: number) => void;
  readonly onRemoveRow?: (rowIndex: number) => void;
  readonly onValidateCell?: (column: TableColumn, value: string) => boolean;
  readonly parseUnit?: (value: string) => Promise<SerializedUnits | null>;
  readonly saveIcon?: (newIcon: AvailableIcon) => void;
  readonly saveColor?: (newColor: AvailableColor) => void;
}

export const EditorTable: FC<EditorTableProps> = ({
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
  saveIcon = noop,
  saveColor = noop,
  parseUnit,
}: EditorTableProps): ReturnType<FC> => {
  const [icon, setIcon] = useState('Table' as AvailableIcon);
  const [color, setColor] = useState('Catskill' as AvailableColor);

  const tableLength = value.columns[0].cells.length;
  return (
    <div css={etStyle}>
      <Table>
        <EditableTableCaption
          value={value.variableName}
          onChange={onChangeCaption}
          readOnly={readOnly}
          initialIcon={icon}
          initialColor={color}
          onChangeColor={(newColor) => {
            saveColor(newColor);
            setColor(newColor);
          }}
          onChangeIcon={(newIcon) => {
            saveIcon(newIcon);
            setIcon(newIcon);
          }}
          trigger={
            <button>
              <span css={tableIconSizeStyles}>{getIcon(icon)}</span>
            </button>
          }
        />
        <thead>
          <TableHeaderRow
            onAddColumn={onAddColumn}
            color={color}
            readOnly={readOnly}
          >
            {value.columns.map((col, columnIndex) => {
              return (
                <EditableTableHeader
                  onChangeColumnType={(newType) => {
                    onChangeColumnType(columnIndex, newType);
                  }}
                  key={columnIndex}
                  color={color}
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
        </tfoot>
      </Table>
    </div>
  );
};
