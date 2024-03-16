import { useMemo } from 'react';
import { useResolved } from '@decipad/react-utils';
<<<<<<< HEAD
import { useResult } from '@decipad/react-contexts';
import { Result, Value } from '@decipad/remote-computer';
import { AggregationKind, Column, DataGroup } from '../../types';
import { layoutPowerData } from './layoutPowerData';
=======
import { Column as ColumnImpl, Comparable } from '@decipad/column';
import { DataViewFilter } from '@decipad/editor-types';
import { AggregationKind, Column, DataGroup } from '../../types';
import { layoutPowerData } from './layoutPowerData';
import { useReplacingColumns } from './useReplacingColumns';
>>>>>>> main

interface UseDataViewLayoutDataProps {
  blockId: string;
  tableName: string;
  columns: Column[];
  aggregationTypes: Array<AggregationKind | undefined>;
  expandedGroups: string[] | undefined;
  includeTotal?: boolean;
  preventExpansion: boolean;
  rotate: boolean;
  filters: Array<DataViewFilter | undefined>;
}

export const useDataViewLayoutData = ({
  blockId,
  tableName,
  columns: _columns,
  aggregationTypes,
  expandedGroups,
  includeTotal = true,
  preventExpansion = false,
  rotate,
  filters,
}: UseDataViewLayoutDataProps): DataGroup[] | undefined => {
<<<<<<< HEAD
  const treeIdentResult = useResult(`${blockId}_shadow`);

  return useResolved(
    useMemo(() => {
      if (!treeIdentResult || treeIdentResult.type !== 'computer-result') {
        return undefined;
      }
      const tree = treeIdentResult.result;
      if (tree.type.kind !== 'tree' || !(tree.value instanceof Value.Tree)) {
        return undefined;
      }
      return layoutPowerData({
        tableName,
        tree: tree as Result.Result<'tree'>,
=======
  const columns = useReplacingColumns({
    tableName,
    columns: _columns,
    roundings,
    filters,
  });

  return useResolved(
    useMemo(
      () =>
        layoutPowerData({
          columns: columns.map((column) => ({
            ...column,
            value: ColumnImpl.fromValues(column.value as Comparable[]),
          })),
          aggregationTypes,
          expandedGroups,
          includeTotal,
          preventExpansion,
          rotate,
        }),
      [
>>>>>>> main
        aggregationTypes,
        expandedGroups,
        includeTotal,
        preventExpansion,
        rotate,
      });
    }, [
      aggregationTypes,
      expandedGroups,
      includeTotal,
      preventExpansion,
      rotate,
      tableName,
      treeIdentResult,
    ])
  );
};
