import {
  type SerializedType,
  type Result,
  Value,
} from '@decipad/remote-computer';
import { type DataGroup } from '../../types';
import { type GenerateGroups } from './generateGroups';
import { type GenerateSmartRow } from './generateSmartRow';
import { aggregationExpression as createAggregationExpression } from '../../utils/aggregationExpression';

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
  indent?: number;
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
  indent = 0,
}: SliceToGroupProps): Promise<DataGroup> => {
  console.log(`>>>>>>>>>>>>>> sliceToGroup (${indent})`, {
    tableName,
    valuePath,
    previousColumnTypes,
    previousColumns,
    aggregations,
  });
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
    indent: indent + 1,
  });

  const collapsible = newGroups.length > 1;

  const smartRow =
    !hideSmartRow && collapsible && tree.value.columns.length > 0
      ? generateSmartRow({
          tableName,
          columnTypes: tree.type.columnTypes,
          columns: tree.value.columns,
          previousColumns: previousColumns.concat(tree.value.columns[0]),
          previousColumnTypes: previousColumnTypes.concat(
            tree.type.columnTypes[0]
          ),
          rotate,
          valuePath,
          aggregations,
          indent: indent + 1,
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

  const aggregationExpression = createAggregationExpression(
    tableName,
    previousColumns,
    previousColumnTypes,
    valuePath,
    aggregations[0]
  );

  console.log(`<<<<<<<<<<<<<< sliceToGroup (${indent})`);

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
    aggregationExpression,
  };
};
