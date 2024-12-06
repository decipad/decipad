import { formatResultPreview } from '@decipad/format';
import { all, count } from '@decipad/generator-utils';
import { useActiveElement, useResolved } from '@decipad/react-utils';
import { Result } from '@decipad/remote-computer';
import {
  HideColumn,
  MenuItem,
  MenuList,
  PaginationControl,
  VariableTypeMenu,
  getTypeIcon,
} from '@decipad/ui';
import { FC, memo, useEffect, useMemo, useRef, useState } from 'react';
import { StyledFooter, StyledInput, StyledTable, TableWrapper } from './styles';
import { CaretDown } from 'libs/ui/src/icons';
import { SimpleTableCellType } from '@decipad/editor-types';
import { assert } from '@decipad/utils';

export type ChangableTableOptions = {
  onChangeColumnType: (
    columnName: string,
    type: SimpleTableCellType | undefined
  ) => void;
  onToggleHideColumn: (columnName: string) => void;
  onChangeColumnName: (originalColumnName: string, columnName: string) => void;
};

export type ChangableVariableOptions = {
  onChangeVariableType: (type: SimpleTableCellType | undefined) => void;
};

type CommonTableProps = {
  tableResult: Result.Result<'table'>;
  hiddenColumns: Array<string>;
};

export type ConnectionTableProps =
  | ({
      type: 'static';
    } & CommonTableProps)
  | ({
      type: 'allow-changes';
    } & ChangableTableOptions &
      CommonTableProps);

const PAGE_SIZE = 10;

type Cell = { columnName: string; content: string };

const getHtmlRows = (
  table: Result.Result<'table'>,
  columns: Array<Result.ResultMaterializedColumn>
): Array<Array<Cell>> => {
  const rows: Array<Array<Cell>> = [];

  if (columns.length === 0) {
    return rows;
  }

  for (let i = 0; i < columns[0].length; i++) {
    const row: Array<Cell> = [];
    for (let j = 0; j < columns.length; j++) {
      row.push({
        columnName: table.type.columnNames[j],
        content: formatResultPreview({
          type: table.type.columnTypes[j],
          value: columns[j][i]!,
        }),
      });
    }
    rows.push(row);
  }

  return rows;
};

const StaticTableHeader: FC<
  Extract<ConnectionTableProps, { type: 'static' }>
> = ({ tableResult }) => {
  return (
    <thead>
      <tr>
        {tableResult.type.columnNames.map((columnName, i) => {
          const Icon = getTypeIcon(tableResult.type.columnTypes[i]);
          return (
            <th key={columnName} scope="col" data-hidden={i === 3}>
              <span>
                <Icon /> <span>{columnName}</span>
              </span>
            </th>
          );
        })}
      </tr>
    </thead>
  );
};

const ToggleInput: FC<{
  text: string;
  onChangeText: (_text: string) => void;
}> = ({ text, onChangeText }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [inputText, setInputText] = useState(text);

  const inputRef = useRef<HTMLInputElement>(null);

  const formRef = useActiveElement<HTMLFormElement>(() => {
    if (!isEditing) {
      return;
    }

    setIsEditing(false);
    onChangeText(inputText);
  });

  useEffect(() => {
    if (!isEditing) return;
    inputRef.current?.focus();
  }, [isEditing]);

  if (isEditing) {
    return (
      <form
        ref={formRef}
        onSubmit={(e) => {
          e.preventDefault();
          setIsEditing(false);
          onChangeText(inputText);
        }}
      >
        <StyledInput
          ref={inputRef}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
        />
      </form>
    );
  }

  return (
    <span
      onDoubleClick={() => {
        setIsEditing(true);
        setInputText(text);
      }}
    >
      {text}
    </span>
  );
};

const ChangableTableHeader: FC<
  Extract<ConnectionTableProps, { type: 'allow-changes' }>
> = ({
  tableResult,
  hiddenColumns,
  onChangeColumnType,
  onChangeColumnName,
  onToggleHideColumn,
}) => {
  return (
    <thead>
      <tr>
        {tableResult.type.columnNames.map((columnName, i) => {
          const Icon = getTypeIcon(tableResult.type.columnTypes[i]);
          const isColumnHidden = hiddenColumns.some((c) => c === columnName);

          return (
            <th key={columnName} scope="col" data-hidden={isColumnHidden}>
              <span>
                <Icon />{' '}
                <ToggleInput
                  text={columnName}
                  onChangeText={(newColumnName) =>
                    onChangeColumnName(columnName, newColumnName)
                  }
                />{' '}
                <VariableTypeMenu
                  trigger={
                    <button
                      data-testid={`table-column-menu-button:${columnName}`}
                    >
                      <CaretDown />
                    </button>
                  }
                  type={tableResult.type.columnTypes[i]}
                  onChangeType={(type) => onChangeColumnType(columnName, type)}
                >
                  <HideColumn
                    isColumnHidden={isColumnHidden}
                    onToggleColumn={() => onToggleHideColumn(columnName)}
                  />
                </VariableTypeMenu>
              </span>
            </th>
          );
        })}
      </tr>
    </thead>
  );
};

type PaginationSizeControlProps = {
  currentPage: number;
  onPageChange: (page: number) => void;

  pageSize: number;
  onChangePageSize: (pageSize: number) => void;

  rowCount: number;
};

const PaginationSizeControl = ({
  currentPage,
  onPageChange,
  pageSize,
  onChangePageSize,
  rowCount,
}: PaginationSizeControlProps) => {
  assert(pageSize > 0 && rowCount >= 0 && currentPage > 0, 'Invalid props');

  return (
    <div>
      <PaginationControl
        startAt={1}
        maxPages={Math.ceil(rowCount / pageSize)}
        page={currentPage}
        onPageChange={onPageChange}
      />
      <span>
        {rowCount} rows, previewing rows {(currentPage - 1) * pageSize + 1} to{' '}
        {Math.min(currentPage * pageSize, rowCount)}
      </span>
      <MenuList root dropdown trigger={<div>Size: {pageSize}</div>}>
        <MenuItem onSelect={() => onChangePageSize(10)}>10</MenuItem>
        <MenuItem onSelect={() => onChangePageSize(25)}>25</MenuItem>
        <MenuItem onSelect={() => onChangePageSize(50)}>50</MenuItem>
        <MenuItem onSelect={() => onChangePageSize(100)}>100</MenuItem>
      </MenuList>
    </div>
  );
};

const TableHeader: FC<ConnectionTableProps> = (props) => {
  switch (props.type) {
    case 'static':
      return <StaticTableHeader {...props} />;
    case 'allow-changes':
      return <ChangableTableHeader {...props} />;
  }
};

/**
 * A result component that assumes that a table is grid.
 * This table will not support nested columns, nested tables.
 *
 * It is optimizised by using `display: table` which allows the browser to
 * do a bunch of optimisations when it comes to rendering.
 */
const UnmemoedConnectionTable: FC<ConnectionTableProps> = (props) => {
  const { tableResult, hiddenColumns } = props;
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);

  const htmlRows = useResolved(
    useMemo(async () => {
      const rows = await Promise.all(
        tableResult.value.map((column) =>
          all(column((page - 1) * pageSize, page * pageSize))
        )
      );

      return getHtmlRows(tableResult, rows);
    }, [page, pageSize, tableResult])
  );

  const rowCount = useResolved(
    useMemo(async () => {
      if (tableResult.type.rowCount != null) {
        return tableResult.type.rowCount;
      }

      if (tableResult.value.length === 0) {
        return undefined;
      }

      const firstColumn = tableResult.value[0];

      return count(firstColumn());
    }, [tableResult.type.rowCount, tableResult.value])
  );

  if (htmlRows == null || rowCount == null) {
    return null;
  }

  return (
    <TableWrapper>
      <StyledTable contentEditable={false}>
        <TableHeader {...props} />
        <tbody>
          {htmlRows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td
                  key={j}
                  data-hidden={hiddenColumns.some((c) => c === cell.columnName)}
                >
                  {cell.content}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <StyledFooter>
          <tr>
            <td colSpan={tableResult.value.length}>
              <PaginationSizeControl
                currentPage={page}
                onPageChange={setPage}
                pageSize={pageSize}
                onChangePageSize={setPageSize}
                rowCount={rowCount}
              />
            </td>
          </tr>
        </StyledFooter>
      </StyledTable>
    </TableWrapper>
  );
};

export const ConnectionTable = memo(UnmemoedConnectionTable);

