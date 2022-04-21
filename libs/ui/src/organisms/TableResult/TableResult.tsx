import { FC, useContext, useState } from 'react';
import { css } from '@emotion/react';
import { CodeResult, Table } from '..';
import { TableData, TableHeader } from '../../atoms';
import { TableHeaderRow, TableRow } from '../../molecules';
import { table } from '../../styles';
import { CodeResultProps } from '../../types';
import { isTabularType, toTableHeaderType } from '../../utils';
import { TableSelectionNumbersContext } from '@decipad/react-contexts';

type TableSelection = {
  column?: number;
  start?: {
    rowIndex: number;
    colIndex: number;
  };
  end?: {
    rowIndex: number;
    colIndex: number;
  };
};

export const TableResult = ({
  parentType,
  type,
  value,
}: CodeResultProps<'table'>): ReturnType<FC> => {
  const { columnNames, columnTypes } = type;
  if (!columnNames.length) {
    throw new Error('Cannot render table with zero columns');
  }
  if (value.length !== columnNames.length) {
    throw new Error(
      `There are ${columnNames.length} column names. Expected values for ${columnNames.length} columns, but received values for ${value.length} columns.`
    );
  }

  const [tableSelection, setTableSelection] = useState<TableSelection | null>();

  const setTableSelectionNumbers = useContext(TableSelectionNumbersContext);

  const selectColumn = (colIndex: number) => {
    setTableSelection({ column: colIndex });
    setTableSelectionNumbers([value[colIndex]]);
  };

  const onTdMouseDown = (rowIndex: number, colIndex: number) => {
    const newTs = { start: { rowIndex, colIndex } };
    setTableSelection(newTs);
  };
  const onTdMouseUp = (rowIndex: number, colIndex: number) => {
    if (tableSelection?.start) {
      let newStartColIndex;
      let newStartRowIndex;
      let newEndColIndex;
      let newEndRowIndex;

      if (colIndex < tableSelection.start.colIndex) {
        newStartColIndex = colIndex;
        newEndColIndex = tableSelection.start.colIndex;
      } else {
        newStartColIndex = tableSelection.start.colIndex;
        newEndColIndex = colIndex;
      }
      if (rowIndex < tableSelection.start.rowIndex) {
        newStartRowIndex = rowIndex;
        newEndRowIndex = tableSelection.start.rowIndex;
      } else {
        newStartRowIndex = tableSelection.start.rowIndex;
        newEndRowIndex = rowIndex;
      }
      const newTs = {
        start: {
          colIndex: newStartColIndex,
          rowIndex: newStartRowIndex,
        },
        end: {
          colIndex: newEndColIndex,
          rowIndex: newEndRowIndex,
        },
      };
      setTableSelection(newTs);

      const columns = value.slice(newStartColIndex, newEndColIndex + 1);
      const cells = columns.map((col) =>
        col.slice(newStartRowIndex, newEndRowIndex + 1)
      );
      setTableSelectionNumbers(cells);
    }
  };

  const tableLength = value[0].length;

  return (
    <Table border={isTabularType(parentType) ? 'inner' : 'all'}>
      <thead>
        <TableHeaderRow actionsColumn={false} readOnly>
          {columnNames?.map((columnName, index) => (
            <TableHeader
              key={index}
              type={toTableHeaderType(columnTypes[index])}
              onClick={() => selectColumn(index)}
            >
              {columnName}
            </TableHeader>
          ))}
        </TableHeaderRow>
      </thead>
      <tbody>
        {Array.from({ length: tableLength }, (_, rowIndex) => (
          <TableRow key={rowIndex} readOnly>
            {value.map((column, colIndex) => {
              const selected =
                tableSelection?.column === colIndex ||
                (rowIndex >= tableSelection?.start?.rowIndex &&
                  rowIndex <= tableSelection?.end?.rowIndex &&
                  colIndex >= tableSelection?.start?.colIndex &&
                  colIndex <= tableSelection?.end?.colIndex);
              return (
                <TableData
                  key={colIndex}
                  selected={selected}
                  onMouseDown={() => onTdMouseDown(rowIndex, colIndex)}
                  onMouseUp={() => onTdMouseUp(rowIndex, colIndex)}
                >
                  <div
                    css={[
                      css(table.getCellWrapperStyles(columnTypes[colIndex])),
                      colIndex === 0 && table.cellLeftPaddingStyles,
                    ]}
                  >
                    <CodeResult
                      parentType={type}
                      type={columnTypes[colIndex]}
                      value={column[rowIndex]}
                      variant="block"
                    />
                  </div>
                </TableData>
              );
            })}
          </TableRow>
        ))}
      </tbody>
    </Table>
  );
};
