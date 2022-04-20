import { Result, SerializedUnits } from '@decipad/language';
import { noop } from '@decipad/utils';
import { FC, Fragment, useEffect, useState } from 'react';
import { css } from '@emotion/react';
import { CodeResult, EditableTableHeader, Table } from '..';
import {
  AddTableRowButton,
  EditableTableCaption,
  EditableTableData,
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
import { p15Medium, p16Bold } from '../../primitives';
import { ErrorMessage } from '../../atoms';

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
  readonly aggregateColumn?: <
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
          <TableRow readOnly>
            {value.columns.map((column, colIndex) => {
              return (
                <AggregateTableData
                  key={colIndex}
                  column={column}
                  aggregateColumn={aggregateColumn}
                />
              );
            })}
            <td></td>
          </TableRow>
        </tfoot>
      </Table>
    </div>
  );
};

const normalizeColumn = (column: TableColumn): TableColumn => {
  if (!Array.isArray(column.aggregations)) {
    return {
      ...column,
      aggregations: [],
    };
  }
  return column;
};

const AggregateTableData: FC<
  { readonly column: TableColumn } & Pick<EditorTableProps, 'aggregateColumn'>
> = ({ column, aggregateColumn }) => {
  return (
    <td
      css={{
        display: 'grid',
        gridTemplateColumns: 'auto auto',
      }}
    >
      {normalizeColumn(column).aggregations.map((aggregation) => {
        return (
          <Fragment key={aggregation}>
            <em css={css(p15Medium)}>{aggregation}</em>
            <strong css={css(p16Bold)}>
              {' '}
              <Aggregate
                aggregate={
                  aggregateColumn &&
                  (() => aggregateColumn(column, aggregation))
                }
              />
            </strong>
          </Fragment>
        );
      })}
    </td>
  );
};

const Aggregate: FC<{ readonly aggregate?: () => Promise<Result> }> = ({
  aggregate,
}) => {
  const [result, setResult] = useState<Result | Error>();
  useEffect(() => {
    if (aggregate) {
      aggregate().then(setResult).catch(setResult);
    }
  }, [aggregate]);

  if (!result) {
    return <>Loading...</>;
  }
  if (result instanceof Error) {
    return <ErrorMessage message={result.message} />;
  }
  return <CodeResult {...result} variant="block" />;
};
