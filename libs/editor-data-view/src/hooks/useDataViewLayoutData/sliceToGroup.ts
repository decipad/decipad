import {
  type SerializedType,
  type Result,
  Value,
} from '@decipad/remote-computer';
import { type DataGroup } from '../../types';
import { type GenerateGroups } from './generateGroups';
import { type GenerateSmartRow } from './generateSmartRow';
import { tryBuildingResult } from './tryBuildingResult';
import { DataViewFilter } from '@decipad/editor-types';

interface SliceToGroupProps {
  tableName: string;
  tree: Result.Result<'tree'>;
  isExpanded: boolean;
  value: Result.OneResult;
  type: SerializedType;
  previousColumns: Array<Value.TreeColumn>;
  previousColumnTypes: Array<SerializedType>;
  previousFilters: Array<DataViewFilter | undefined>;
  valuePath: Array<Result.OneResult>;
  aggregations: Array<string | undefined>;
  roundings: Array<string | undefined>;
  filters: Array<DataViewFilter | undefined>;
  hideSmartRow: boolean;
  groupId: string;
  preventExpansion: boolean;
  rotate: boolean;
  replicaCount: number;
  indent?: number;
  expandedGroups?: string[];
  aggregationExpression?: string;
  generateGroups: GenerateGroups;
  generateSmartRow: GenerateSmartRow;
}

export const sliceToGroup = async ({
  tableName,
  tree,
  isExpanded,
  value,
  type,
  previousColumns,
  previousColumnTypes,
  previousFilters,
  valuePath,
  aggregations,
  roundings,
  filters,
  hideSmartRow,
  groupId,
  preventExpansion,
  rotate,
  replicaCount,
  indent = 0,
  expandedGroups,
  aggregationExpression,
  generateGroups,
  generateSmartRow,
}: SliceToGroupProps): Promise<DataGroup> => {
  // console.log(`>>>>>>>>>>>>>> sliceToGroup (${indent})`, {
  //   isExpanded,
  //   tableName,
  //   valuePath,
  //   previousColumnTypes,
  //   previousColumns,
  //   aggregations,
  //   tree,
  // });
  const newGroups = await generateGroups({
    tableName,
    tree,
    previousColumns,
    previousColumnTypes,
    previousFilters,
    valuePath,
    parentGroupId: groupId,
    preventExpansion,
    rotate,
    aggregations,
    roundings,
    filters,
    indent: indent + 1,
    expandedGroups,
  });

  const collapsible = newGroups.length > 1;

  const smartRow =
    !hideSmartRow && collapsible && tree.value.columns.length > 0
      ? generateSmartRow({
          aggregation: tryBuildingResult(
            tree.value.columns[0].aggregation,
            type
          ),
          tableName,
          columnTypes: tree.type.columnTypes,
          columns: tree.value.columns,
          previousColumns,
          previousColumnTypes,
          previousFilters,
          rotate,
          valuePath,
          aggregations,
          roundings,
          filters,
          indent,
        })
      : null;

  const children = [
    smartRow,
    ...(isExpanded || !collapsible ? newGroups : []),
  ].filter(Boolean) as DataGroup[];

  const aggregationResult =
    indent > 0
      ? tryBuildingResult(tree.value.rootAggregation, type) ?? undefined
      : undefined;

  return {
    elementType: 'group',
    id: groupId,
    value,
    type,
    children,
    collapsible,
    replicaCount,
    aggregationResult,
    aggregationExpression,
  };
};
