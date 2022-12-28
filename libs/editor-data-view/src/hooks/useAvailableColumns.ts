import { useEffect, useMemo, useState } from 'react';
import { useComputer, useResult } from '@decipad/react-contexts';
import { Result, SerializedType } from '@decipad/computer';
import { dequal } from 'dequal';
import { Column } from '../types';

const getColumnType = (type: SerializedType): SerializedType => {
  if (type.kind === 'column') {
    return type.cellType;
  }
  return type;
};

export const useAvailableColumns = (blockId: string): Column[] | undefined => {
  const computer = useComputer();
  const result = useResult(blockId || '')?.result as
    | Result.Result<'table'>
    | undefined;

  const tableName = computer.getSymbolDefinedInBlock$.use(blockId);
  const availableColumns = computer.getAllColumns$.use(tableName ?? '');

  // sort column names and types according to user preferences

  const dataColumns = useMemo((): Column[] | undefined => {
    if (!result) {
      return undefined;
    }
    return availableColumns.map((column) => ({
      name: column.columnName,
      blockId: column.blockId,
      type: getColumnType(column.result.type),
      value: column.result.value,
    }));
  }, [availableColumns, result]);

  const [stableDataColumns, setStableDataColumns] = useState(dataColumns);

  useEffect(() => {
    if (dataColumns && !dequal(stableDataColumns, dataColumns)) {
      setStableDataColumns(dataColumns);
    }
  }, [dataColumns, stableDataColumns]);

  return stableDataColumns;
};
