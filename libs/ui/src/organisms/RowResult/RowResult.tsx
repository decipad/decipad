import { FC } from 'react';
import { css } from '@emotion/react';
import { TableData, TableHeader } from '../../atoms';
import { TableHeaderRow, TableRow } from '../../molecules';
import { CodeResult, Table } from '..';
import { table } from '../../styles';
import { CodeResultProps } from '../../types';
import { isTabularType, toTableHeaderType } from '../../utils';

export const RowResult = ({
  parentType,
  type,
  value,
}: CodeResultProps<'row'>): ReturnType<FC> => {
  const { rowCellNames, rowCellTypes } = type;
  return (
    <Table border={isTabularType(parentType) ? 'inner' : 'all'}>
      <thead>
        <TableHeaderRow readOnly>
          {rowCellNames.map((columnName, colIndex) => (
            <th key={colIndex}>
              <TableHeader type={toTableHeaderType(rowCellTypes[colIndex])}>
                {columnName}
              </TableHeader>
            </th>
          ))}
        </TableHeaderRow>
      </thead>
      <tbody>
        <TableRow readOnly>
          {value.map((col, colIndex) => {
            return (
              <td key={colIndex}>
                <TableData>
                  <div
                    css={[
                      css(table.getCellWrapperStyles(rowCellTypes[colIndex])),
                      colIndex === 0 && table.cellLeftPaddingStyles,
                    ]}
                  >
                    <CodeResult
                      parentType={type}
                      type={rowCellTypes[colIndex]}
                      value={col}
                      variant="block"
                    />
                  </div>
                </TableData>
              </td>
            );
          })}
        </TableRow>
      </tbody>
    </Table>
  );
};
