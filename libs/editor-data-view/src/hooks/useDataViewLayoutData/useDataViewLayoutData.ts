import { Result } from '@decipad/computer';
import { useEffect, useMemo, useState } from 'react';
import { isDefined } from '@decipad/utils';
import { AggregationKind, Column, DataGroup } from '../../types';
import { LayoutPowerDataProps, layoutPowerData } from './layoutPowerData';
import { useReplacingColumns } from './useReplacingColumns';

interface UseDataViewLayoutDataProps {
  tableName: string;
  columns: Array<Column | undefined>;
  aggregationTypes?: Array<AggregationKind | undefined>;
  roundings?: Array<string | undefined>;
  expandedGroups?: string[] | undefined;
  includeTotal?: boolean;
  preventExpansion: boolean;
  rotate: boolean;
}

export const useDataViewLayoutData = ({
  tableName,
  columns: _columns,
  aggregationTypes,
  roundings,
  expandedGroups,
  includeTotal = true,
  preventExpansion = false,
  rotate,
}: UseDataViewLayoutDataProps): DataGroup[] => {
  const columns = useReplacingColumns({
    tableName,
    columns: _columns,
    roundings,
  });

  const dataGroups = useMemo(
    () =>
      columns.every(isDefined) &&
      layoutPowerData({
        columns: columns.map((column) => ({
          ...column,
          value:
            column.value &&
            Result.Column.fromValues(column.value as Result.Comparable[]),
        })) as LayoutPowerDataProps['columns'],
        aggregationTypes,
        expandedGroups,
        includeTotal,
        preventExpansion,
        rotate,
      }),
    [
      aggregationTypes,
      columns,
      expandedGroups,
      includeTotal,
      preventExpansion,
      rotate,
    ]
  );

  const [resolvedDataGroups, setResolvedDataGroups] = useState<DataGroup[]>([]);

  useEffect(() => {
    (async () => {
      dataGroups && setResolvedDataGroups(await dataGroups);
    })();
  }, [dataGroups]);

  return resolvedDataGroups;
};
