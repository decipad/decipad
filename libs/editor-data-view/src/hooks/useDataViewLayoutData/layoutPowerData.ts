import { editorStatsStore } from '@decipad/react-contexts';
import { Value, type Result } from '@decipad/remote-computer';
import { type DataViewFilter } from '@decipad/editor-types';
import type { AggregationKind, DataGroup } from '../../types';
import { generateGroups } from './generateGroups';
import { generateSmartRow } from './generateSmartRow';
import { identity } from '@decipad/utils';
import { tryBuildingResult } from './tryBuildingResult';

interface LayoutPowerDataProps {
  tableName: string;
  tree: Result.Result<'tree'>;
  aggregationTypes: Array<AggregationKind | undefined>;
  roundings: Array<string | undefined>;
  filters: Array<DataViewFilter | undefined>;
  expandedGroups: string[] | undefined;
  includeTotal?: boolean;
  preventExpansion: boolean;
  rotate: boolean;
}

export const layoutPowerData = async ({
  tableName,
  tree,
  aggregationTypes,
  roundings,
  filters,
  expandedGroups,
  includeTotal = true,
  preventExpansion = false,
  rotate,
}: LayoutPowerDataProps): Promise<DataGroup[]> => {
  if (!(tree.value instanceof Value.Tree)) {
    console.error('Expected tree value', tree);
    throw new Error('Expected tree value');
  }
  // console.log('---------------------------');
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
    previousFilters: [],
    aggregations: aggregationTypes,
    roundings,
    filters,
  });

  const totalGroup =
    includeTotal &&
    tree.value.columns.length > 0 &&
    generateSmartRow({
      aggregation: tryBuildingResult(
        tree.value.columns[0].aggregation,
        tree.type.columnTypes[0]
      ),
      tableName,
      columnTypes: tree.type.columnTypes,
      columns: tree.value.columns,
      global: true,
      rotate: false,
      valuePath: [],
      previousColumns: [],
      previousColumnTypes: [],
      previousFilters: [],
      aggregations: aggregationTypes,
      roundings,
      filters,
      indent: -Infinity,
    });

  const result = [
    ...rootGroups,
    ...(totalGroup && !!aggregationTypes.filter(identity).length
      ? [totalGroup]
      : []),
  ];
  // console.log('layoutPowerData result', result);
  const elapsedMs = Date.now() - start;
  editorStatsStore
    .getState()
    .pushDataViewStat({ computeLayoutElapsedTimeMs: elapsedMs });

  return result;
};
