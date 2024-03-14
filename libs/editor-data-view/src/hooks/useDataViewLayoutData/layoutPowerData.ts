import { editorStatsStore } from '@decipad/react-contexts';
import { type Result } from '@decipad/remote-computer';
import { AggregationKind, DataGroup } from '../../types';
import { generateGroups } from './generateGroups';
import { generateSmartRow } from './generateSmartRow';

interface LayoutPowerDataProps {
  tableName: string;
  tree: Result.Result<'tree'>;
  aggregationTypes: Array<AggregationKind | undefined>;
  expandedGroups: string[] | undefined;
  includeTotal?: boolean;
  preventExpansion: boolean;
  rotate: boolean;
}

export const layoutPowerData = async ({
  tableName,
  tree,
  aggregationTypes,
  expandedGroups,
  includeTotal = true,
  preventExpansion = false,
  rotate,
}: LayoutPowerDataProps): Promise<DataGroup[]> => {
  const start = Date.now();
  const rootGroups = await generateGroups({
    tableName,
    tree,
    expandedGroups,
    preventExpansion,
    rotate,
    valuePath: [],
    previousColumns: [],
    previousColumnTypes: [],
  });

  const totalGroup =
    includeTotal &&
    tree.value.columns.length > 0 &&
    generateSmartRow({
      tableName,
      columnTypes: tree.type.columnTypes,
      columns: tree.value.columns,
      global: true,
      rotate: false,
      valuePath: [],
      previousColumns: [],
      previousColumnTypes: [],
    });

  const result = [
    ...rootGroups,
    ...(totalGroup && !!aggregationTypes.filter((f) => f).length
      ? [totalGroup]
      : []),
  ];
  const elapsedMs = Date.now() - start;
  editorStatsStore
    .getState()
    .pushDataViewStat({ computeLayoutElapsedTimeMs: elapsedMs });

  return result;
};
