import { useComputer } from '@decipad/react-contexts';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Column } from '../../types';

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

  const replacingColumnObservables = useMemo(
    () =>
      roundings.map((rounding, columnIndex) => {
        if (!rounding) {
          return undefined;
        }
        const column = columns[columnIndex];
        if (!column) {
          return;
        }
        return computer.expressionResultFromText$(
          `round(${tableName}.${column.name}, ${rounding})`
        );
      }),
    [columns, computer, roundings, tableName]
  );

  const [replacingColumns, setReplacingColumns] = useState<Column[]>([]);
  const replacingColumnsRef = useRef(replacingColumns);
  replacingColumnsRef.current = replacingColumns;

  useEffect(() => {
    const subscriptions = replacingColumnObservables.map((obs, colIndex) =>
      obs?.subscribe((result) => {
        const replaceBy = [...replacingColumnsRef.current];
        const originalColumn = columns[colIndex];
        if (originalColumn) {
          replaceBy[colIndex] = {
            ...originalColumn,
            type: result.type,
            value: result.value as Column['value'],
          };
          setReplacingColumns(replaceBy);
        }
      })
    );

    return () => {
      for (const subscription of subscriptions) {
        subscription?.unsubscribe();
      }
    };
  }, [columns, replacingColumnObservables]);

  return columns.map(
    (originalColumn, colIndex) => replacingColumns[colIndex] ?? originalColumn
  );
};
