import { all } from '@decipad/generator-utils';
import DeciNumber from '@decipad/number';
import { useResolved } from '@decipad/react-utils';
import { Result } from '@decipad/remote-computer';
import { FC, memo, useMemo } from 'react';

type TableProps = Readonly<{
  table: Result.Result<'table'>;
}>;

const UnmemoedTable: FC<TableProps> = ({ table }) => {
  const paginatedColumns = useResolved(
    useMemo(async () => {
      return Promise.all(table.value.map((column) => all(column(0, 10))));
    }, [table.value])
  );

  const columnsToRows = useMemo(() => {
    if (paginatedColumns == null) {
      return undefined;
    }

    const rows: Array<Array<Result.OneResult>> = [];
    for (let i = 0; i < paginatedColumns.length; i++) {
      const currentRow: Array<Result.OneResult> = [];

      for (const column of paginatedColumns) {
        currentRow.push(column[i]);
      }

      rows.push(currentRow);
    }

    return rows;
  }, [paginatedColumns]);

  if (paginatedColumns == null || columnsToRows == null) {
    return <>Loading...</>;
  }

  return (
    <table>
      <tr>
        {table.type.columnNames.map((columnName) => (
          <th key={columnName}>{columnName}</th>
        ))}
      </tr>
      {columnsToRows.map((row, i) => (
        <tr key={i}>
          {row.map((value) => {
            if (typeof value === 'string') {
              return value;
            }

            if (value instanceof DeciNumber) {
              return String(value.n! / value.d!);
            }

            if (typeof value === 'boolean') {
              return String(value);
            }

            return 'couldnt do this one.';
          })}
        </tr>
      ))}
    </table>
  );
};

export const Table = memo(UnmemoedTable);
