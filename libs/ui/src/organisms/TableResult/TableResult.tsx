import { useMemo, FC } from 'react';
import { css } from '@emotion/react';
import pluralize from 'pluralize';
import { PaginationControl, Table } from '..';
import { TableHeader } from '../../atoms';
import { TableHeaderRow, TableRow } from '../../molecules';
import { tableControlWidth } from '../../styles/table';
import { CodeResultProps } from '../../types';
import { isTabularType, toTableHeaderType } from '../../utils';
import {
  tableOverflowStyles,
  tableWrapperStyles,
} from '../EditorTable/EditorTable';
import { TableColumnHeader } from '../TableColumnHeader/TableColumnHeader';
import { TableResultCell } from './TableResultCell';
import { cssVar, p13Regular } from '../../primitives';
import { usePagination } from '../../utils/usePagination';
import { useMaterializedResult } from '../../hooks';

const MAX_ROWS_PER_PAGE = 10;

const liveTableWrapperStyles = css({
  left: '20px',
});

const liveTableOverflowStyles = css({
  minWidth: `calc(((100vw - 700px) / 2) - (${tableControlWidth} * -2))`,
});

const liveTableEmptyCellStyles = css({
  border: 0,
});

const paginationControlWrapperTdStyles = css({
  border: 0,
  padding: '6px 8px 6px 12px',
});

const pageDescriptionStyles = css(p13Regular, {
  color: cssVar('normalTextColor'),
});

const footerRowStyles = css({
  backgroundColor: cssVar('tableFooterBackgroundColor'),
});

type TableResultProps =
  | CodeResultProps<'table'>
  | CodeResultProps<'materialized-table'>;

export const TableResult: FC<TableResultProps> = ({
  parentType,
  type: _type,
  value: _value,
  onDragStartCell,
  onDragEnd,
  tooltip = true,
  isLiveResult = false,
  firstTableRowControls,
  onChangeColumnType,
  element,
}) => {
  const result = useMaterializedResult(
    useMemo(() => ({ type: _type, value: _value }), [_type, _value])
  ) as
    | undefined
    | Pick<CodeResultProps<'materialized-table'>, 'type' | 'value'>;

  const allowsForLookup =
    result?.type.columnTypes && result.type.columnTypes[0]?.kind === 'string';

  if (result && result.value.length !== result.type.columnNames.length) {
    throw new Error(
      `There are ${result.type.columnNames.length} column names. Expected values for ${result.type.columnNames.length} columns, but received values for ${result.value.length} columns.`
    );
  }

  const tableLength = result?.value.at(0)?.length ?? 0;

  const isNested = useMemo(() => isTabularType(parentType), [parentType]);

  if (
    result &&
    (!Array.isArray(result.value) ||
      !(result.value as Array<unknown>).every((col: unknown) =>
        Array.isArray(col)
      ))
  ) {
    console.error(result.value);
    throw new Error('invalid table value');
  }

  const { page, offset, presentRowCount, valuesForPage, setPage } =
    usePagination({
      all: result?.value,
      maxRowsPerPage: MAX_ROWS_PER_PAGE,
    });

  if (tableLength == null) {
    return null;
  }

  return (
    <div
      css={[
        isLiveResult && tableWrapperStyles,
        isLiveResult && liveTableWrapperStyles,
      ]}
    >
      <div
        css={[
          isLiveResult && tableOverflowStyles,
          isLiveResult && liveTableOverflowStyles,
        ]}
        contentEditable={false}
      />

      <Table
        border={isNested ? 'inner' : 'all'}
        isReadOnly={!isLiveResult}
        isLiveResult={isLiveResult}
        head={
          <TableHeaderRow readOnly={!isLiveResult}>
            {result?.type.columnNames?.map((columnName, index) =>
              isLiveResult ? (
                <TableColumnHeader
                  key={index}
                  type={toTableHeaderType(result?.type.columnTypes[index])}
                  isFirst={index === 0}
                  isForImportedColumn={isLiveResult}
                  onChangeColumnType={(columnType) =>
                    onChangeColumnType?.(index, columnType)
                  }
                >
                  {columnName}
                </TableColumnHeader>
              ) : (
                <TableHeader
                  type={toTableHeaderType(result?.type.columnTypes[index])}
                  key={index}
                  isEditable={false}
                  showIcon={isLiveResult}
                >
                  {columnName}
                </TableHeader>
              )
            )}
          </TableHeaderRow>
        }
        body={
          <>
            {result &&
              Array.from({ length: presentRowCount }, (_, rowIndex) => (
                <TableRow
                  key={rowIndex}
                  readOnly={!isLiveResult || rowIndex > 0}
                  tableCellControls={
                    (isLiveResult && rowIndex === 0 && firstTableRowControls) ||
                    (isLiveResult && <th></th>) ||
                    false
                  }
                >
                  {isLiveResult && rowIndex > 0 && (
                    <th css={liveTableEmptyCellStyles}></th>
                  )}
                  {valuesForPage.map((column, colIndex) => (
                    <TableResultCell
                      key={colIndex}
                      cellValue={column[rowIndex]}
                      colIndex={colIndex}
                      isLiveResult={isLiveResult}
                      allowsForLookup={allowsForLookup}
                      onDragStartCell={onDragStartCell}
                      onDragEnd={onDragEnd}
                      tableType={result.type}
                      columnName={result.type.columnNames[colIndex]}
                      columnType={result.type.columnTypes[colIndex]}
                      value={result.value[0][rowIndex] as string}
                      element={element}
                      tooltip={tooltip}
                    />
                  ))}
                </TableRow>
              ))}
          </>
        }
        footer={
          tableLength > MAX_ROWS_PER_PAGE && (
            <TableRow
              key="pagination"
              readOnly={true}
              tableCellControls={false}
            >
              {isLiveResult && <th></th>}
              <td
                css={[paginationControlWrapperTdStyles, footerRowStyles]}
                colSpan={result?.type.columnNames.length}
              >
                <PaginationControl
                  page={page}
                  onPageChange={setPage}
                  startAt={1}
                  maxPages={Math.ceil(tableLength / MAX_ROWS_PER_PAGE)}
                >
                  <span css={pageDescriptionStyles}>
                    {tableLength} {pluralize('row', tableLength)}
                    {`, previewing rows ${offset + 1} to ${
                      offset + presentRowCount
                    }`}
                  </span>
                </PaginationControl>
              </td>
            </TableRow>
          )
        }
      ></Table>
    </div>
  );
};
