import { useMemo } from 'react';
import { useResolved } from '@decipad/react-utils';
import { useResult } from '@decipad/react-contexts';
import { Result, Value } from '@decipad/remote-computer';
import { AggregationKind, Column, DataGroup } from '../../types';
import { layoutPowerData } from './layoutPowerData';

interface UseDataViewLayoutDataProps {
  blockId: string;
  tableName: string;
  columns: Column[];
  aggregationTypes: Array<AggregationKind | undefined>;
  roundings: Array<string | undefined>;
  expandedGroups: string[] | undefined;
  includeTotal?: boolean;
  preventExpansion: boolean;
  rotate: boolean;
}

export const useDataViewLayoutData = ({
  blockId,
  tableName,
  columns: _columns,
  aggregationTypes,
  roundings,
  expandedGroups,
  includeTotal = true,
  preventExpansion = false,
  rotate,
}: UseDataViewLayoutDataProps): DataGroup[] | undefined => {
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
        aggregationTypes,
        roundings,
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
      roundings,
      tableName,
      treeIdentResult,
    ])
  );
};
