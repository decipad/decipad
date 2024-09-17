import { formatResultPreview } from '@decipad/format';
import { all, count } from '@decipad/generator-utils';
import { useResolved } from '@decipad/react-utils';
import { Result } from '@decipad/remote-computer';
import {
  PaginationControl,
  cssVar,
  getTypeIcon,
  p13Medium,
  p14Medium,
} from '@decipad/ui';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { FC, memo, useMemo, useState } from 'react';

export type ConnectionTableProps = {
  tableResult: Result.Result<'table'>;
};

const PAGE_SIZE = 25;

const getHtmlRows = (
  table: Result.Result<'table'>,
  columns: Array<Result.ResultMaterializedColumn>
): Array<Array<string>> => {
  const rows: Array<Array<string>> = [];

  for (let i = 0; i < columns[0].length; i++) {
    const row: Array<string> = [];
    for (let j = 0; j < columns.length; j++) {
      row.push(
        formatResultPreview({
          type: table.type.columnTypes[j],
          value: columns[j][i]!,
        })
      );
    }
    rows.push(row);
  }

  return rows;
};

const UnmemoedConnectionTable: FC<ConnectionTableProps> = ({ tableResult }) => {
  const [page, setPage] = useState(1);

  const rows = useResolved(
    useMemo(
      () =>
        Promise.all(
          tableResult.value.map((column) =>
            all(column((page - 1) * PAGE_SIZE, page * PAGE_SIZE))
          )
        ),
      [page, tableResult.value]
    )
  );

  const rowCount = useResolved(
    useMemo(async () => {
      if (tableResult.type.rowCount != null) {
        return tableResult.type.rowCount;
      }

      const firstColumn = tableResult.value[0];

      return count(firstColumn());
    }, [tableResult.type.rowCount, tableResult.value])
  );

  if (rows == null || rowCount == null) {
    return null;
  }

  return (
    <Table contentEditable={false}>
      <thead>
        <tr>
          {tableResult.type.columnNames.map((columnName, i) => {
            const Icon = getTypeIcon(tableResult.type.columnTypes[i]);
            return (
              <th key={columnName} scope="col">
                <span>
                  <Icon /> <span>{columnName}</span>
                </span>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {getHtmlRows(tableResult, rows).map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (
              <td key={j}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <td colSpan={tableResult.value.length}>
            <PaginationControl
              startAt={1}
              maxPages={Math.ceil(rowCount / PAGE_SIZE)}
              page={page}
              onPageChange={setPage}
            />
          </td>
        </tr>
      </tfoot>
    </Table>
  );
};

export const ConnectionTable = memo(UnmemoedConnectionTable);

const borderStyles = css({
  borderRadius: 8,
  border: `1px solid ${cssVar('borderDefault')}`,
  borderCollapse: 'separate',
  borderSpacing: 0,

  thead: {
    borderCollapse: 'separate',
    th: {
      borderBottom: `2px solid ${cssVar('borderDefault')}`,
    },
    'th:first-child': {
      borderTopLeftRadius: 8,
    },
    'th:last-child': {
      borderTopRightRadius: 8,
    },
  },

  'td:not(:last-child), th:not(:last-child)': {
    borderRight: `1px solid ${cssVar('borderDefault')}`,
  },

  tbody: {
    tr: {
      'tr, td': {
        borderBottom: `1px solid ${cssVar('borderDefault')}`,
      },
    },
  },
});

const spacingStyles = css({
  tableLayout: 'auto',

  'th, td': {
    padding: '4px 8px',
    height: '36px',
    verticalAlign: 'middle',
  },

  th: {
    'span:first-child': {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      width: '100%',

      svg: {
        flex: '0 0 auto',
        width: '16px',
        height: '16px',
      },

      span: {
        width: '100%',
        display: 'inline-flex',
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'stretch',
      },
    },
  },
});

const generalStyles = css({
  th: p13Medium,
  td: p14Medium,

  thead: {
    backgroundColor: cssVar('backgroundSubdued'),
  },
});

const Table = styled.table(borderStyles, spacingStyles, generalStyles);
