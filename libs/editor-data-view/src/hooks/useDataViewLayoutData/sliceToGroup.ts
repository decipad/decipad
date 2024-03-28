import {
  type SerializedType,
  type Result,
  Value,
} from '@decipad/remote-computer';
import { type DataGroup } from '../../types';
import { type GenerateGroups } from './generateGroups';
import { type GenerateSmartRow } from './generateSmartRow';
import { aggregationExpression } from '../../utils/aggregationExpression';

interface SliceToGroupProps {
  tableName: string;
  tree: Result.Result<'tree'>;
  isExpanded: boolean;
  value: Result.OneResult;
  type: SerializedType;
  previousColumns: Array<Value.TreeColumn>;
  previousColumnTypes: Array<SerializedType>;
  valuePath: Array<Result.OneResult>;
  aggregations: Array<string | undefined>;
  hideSmartRow: boolean;
  groupId: string;
  generateGroups: GenerateGroups;
  generateSmartRow: GenerateSmartRow;
  preventExpansion: boolean;
  rotate: boolean;
  replicaCount: number;
}

export const sliceToGroup = async ({
  tableName,
  tree,
  isExpanded,
  value,
  type,
  previousColumns,
  previousColumnTypes,
  valuePath,
  aggregations,
  hideSmartRow,
  groupId,
  generateGroups,
  generateSmartRow,
  preventExpansion,
  rotate,
  replicaCount,
}: SliceToGroupProps): Promise<DataGroup> => {
  const newGroups = await generateGroups({
    tableName,
    tree,
    previousColumns,
    previousColumnTypes,
    valuePath,
    parentGroupId: groupId,
    preventExpansion,
    rotate,
    aggregations,
  });

  const collapsible = newGroups.length > 1;

  const smartRow =
    !hideSmartRow && collapsible && tree.value.columns.length > 0
      ? generateSmartRow({
          tableName,
          columnTypes: tree.type.columnTypes,
          columns: tree.value.columns,
          previousColumns,
          previousColumnTypes,
          rotate,
          valuePath,
          aggregations,
        })
      : null;

  let children = [
    smartRow,
    ...(isExpanded || !collapsible ? newGroups : []),
  ].filter(Boolean) as DataGroup[];

  if (isExpanded) {
    children = children.map((child, index) => {
      if (index > 0 && child.elementType === 'group') {
        return {
          ...child,
          column: undefined,
        };
      }
      return child;
    });
  }

  return {
    elementType: 'group',
    id: groupId,
    value,
    type,
    children,
    collapsible,
    replicaCount,
    aggregationResult: tree.value.columns.length
      ? ({
          type: tree.type.columnTypes[0],
          value: tree.value.columns[0].aggregation,
        } as Result.Result)
      : undefined,
    aggregationExpression: aggregationExpression(
      tableName,
      previousColumns,
      previousColumnTypes,
      valuePath,
      aggregations[0]
    ),
  };
};
