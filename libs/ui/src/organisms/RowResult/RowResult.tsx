import { FC } from 'react';
import { css } from '@emotion/react';
import { TableData, TableHeader } from '../../atoms';
import { TableHeaderRow, TableRow } from '../../molecules';
import { CodeResult, Table } from '..';
import { table } from '../../styles';
import { CodeResultProps } from '../../types';
import {
  defaultTableColor,
  isTabularType,
  toTableHeaderType,
} from '../../utils';

export const RowResult = ({
  parentType,
  type,
  value,
}: CodeResultProps<'row'>): ReturnType<FC> => {
  const { rowCellNames, rowCellTypes } = type;
  return (
    <Table border={isTabularType(parentType) ? 'inner' : 'all'}>
      <thead>
        <TableHeaderRow color={defaultTableColor} readOnly>
          {rowCellNames.map((columnName, colIndex) => (
            <TableHeader
              color={defaultTableColor}
              key={colIndex}
              type={toTableHeaderType(rowCellTypes[colIndex])}
            >
              {columnName}
            </TableHeader>
          ))}
        </TableHeaderRow>
      </thead>
      <tbody>
        <TableRow readOnly>
          {value.map((col, colIndex) => {
            return (
              <TableData key={colIndex}>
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
            );
          })}
        </TableRow>
      </tbody>
    </Table>
  );
};
