import { SerializedType, isColumn } from '@decipad/computer';
import { useComputer } from '@decipad/react-contexts';
import { dequal } from '@decipad/utils';
import { useEffect, useState } from 'react';
import {
  debounceTime,
  distinctUntilChanged,
  map,
  switchMap,
} from 'rxjs/operators';
import { Column, ImmaterializedColumn } from '../types';
import { materializeColumn } from '../utils/materializeColumn';

const DEBOUNCE_RESULT_MS = 100;

const getColumnType = (type: SerializedType): SerializedType => {
  if (isColumn(type)) {
    return type.cellType;
  }
  return type;
};

type Result<T> =
  | {
      status: 'success';
      result: T;
    }
  | {
      status: 'error';
      err: string | Error;
    }
  | { status: 'no value' };

export const useAvailableColumns = (blockId: string): Result<Column[]> => {
  const computer = useComputer();
  const [availableColumns, setAvailableColumns] = useState<Result<Column[]>>({
    status: 'no value',
  });

  useEffect(() => {
    const sub = computer.getAllColumns$
      .observe(blockId)
      .pipe(
        map((columns) => {
          return columns.map(
            (column): ImmaterializedColumn => ({
              name: column.columnName,
              blockId: column.blockId,
              type: getColumnType(column.result.type),
              value: column.result.value,
            })
          );
        }),
        debounceTime(DEBOUNCE_RESULT_MS),
        distinctUntilChanged(
          (cur: ImmaterializedColumn[], next: ImmaterializedColumn[]) =>
            dequal(cur, next)
        ),
        switchMap(
          (columns: ImmaterializedColumn[]): Promise<Result<Column[]>> => {
            const materializedColumns = columns.map(
              materializeColumn
            ) as Promise<Column>[];
            return Promise.all(materializedColumns)
              .then(
                (result) =>
                  ({
                    status: 'success',
                    result,
                  } as Result<Column[]>)
              )
              .catch((err) =>
                Promise.resolve({ status: 'error', err } as Result<Column[]>)
              );
          }
        )
      )
      .subscribe(setAvailableColumns);

    return () => {
      sub.unsubscribe();
    };
  }, [blockId, computer.getAllColumns$]);

  return availableColumns;
};
