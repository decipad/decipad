import { useComputer } from '@decipad/react-contexts';
import { useEffect, useMemo, useState } from 'react';
import { isColumn, materializeResult } from '@decipad/remote-computer';
import { Column } from '../../types';
import { concatMap } from 'rxjs';
import { ColumnQuery, buildExpression } from './buildExpression';

interface UserReplacingColumnsProps {
  tableName: string;
  columns: Column[];
  roundings: Array<string | undefined>;
}

export const useReplacingColumns = ({
  tableName,
  columns,
  roundings,
}: UserReplacingColumnsProps): Column[] => {
  const computer = useComputer();
  const queryList: ColumnQuery[] = useMemo(
    () => [
      {
        type: 'string',
        columnName: 'Column1',
        op: '==',
        operand: 'c',
      },
    ],
    []
  );
  const replacingColumnObservables = useMemo(
    () =>
      roundings.map((rounding, columnIndex) => {
        const column = columns[columnIndex];
        if (!column) {
          return;
        }
        const expression = buildExpression(
          tableName,
          column.name,
          queryList,
          rounding
        );
        return computer.expressionResultFromText$(expression);
      }),
    [columns, computer, queryList, roundings, tableName]
  );

  const [replacingColumns, setReplacingColumns] = useState<Column[]>([]);

  useEffect(() => {
    const subscriptions = replacingColumnObservables.map((obs, colIndex) =>
      obs
        ?.pipe(concatMap(async (result) => materializeResult(result)))
        .subscribe((result) => {
          const originalColumn = columns[colIndex];
          if (originalColumn) {
            setReplacingColumns((previousColumns) => {
              const replaceBy = [...previousColumns];
              replaceBy[colIndex] = {
                ...originalColumn,
                type: isColumn(result.type)
                  ? result.type.cellType
                  : result.type,
                value: result.value as Column['value'],
              };
              return replaceBy;
            });
          }
        })
    );

    return () => {
      for (const subscription of subscriptions) {
        subscription?.unsubscribe();
      }
      setReplacingColumns([]);
    };
  }, [columns, replacingColumnObservables]);

  return useMemo(
    () =>
      columns.map(
        (originalColumn, colIndex) =>
          replacingColumns[colIndex] ?? originalColumn
      ),
    [columns, replacingColumns]
  );
};
