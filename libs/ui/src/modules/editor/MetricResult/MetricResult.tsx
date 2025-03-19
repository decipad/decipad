import { CodeResultProps } from '../../../types';
import { FC, useMemo } from 'react';
import { TableResult } from '../TableResult/TableResult';
import { MaterializedTable, Table } from '@decipad/language-interfaces';
import { isResultGenerator } from '@decipad/language-types';

export const MetricResult: FC<CodeResultProps<'metric'>> = ({
  type,
  ...props
}) => {
  return (
    <TableResult
      {...props}
      type={useMemo(
        () =>
          ({
            kind: isResultGenerator(props.value[0])
              ? 'table'
              : 'materialized-table',
            columnNames: ['Date', 'Value'],
            columnTypes: [
              { kind: 'date', date: type.granularity },
              type.valueType,
            ],
            indexName: null,
          } satisfies MaterializedTable | Table),
        [props.value, type.granularity, type.valueType]
      )}
    />
  );
};
