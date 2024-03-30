import {
  type SerializedType,
  type Result,
  Value,
  Unknown,
} from '@decipad/remote-computer';
import { type DataGroup } from '../../types';
import { type GenerateGroups } from './generateGroups';
import { type GenerateSmartRow } from './generateSmartRow';
import { aggregationExpression as createAggregationExpression } from '../../utils/aggregationExpression';
import { tryBuildingResult } from './tryBuildingResult';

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

const unknownResult: Result.Result<'pending'> = {
  type: {
    kind: 'pending',
  },
  value: Unknown,
};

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
  // console.log(`>>>>>>>>>>>>>> sliceToGroup (${indent})`, {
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
          aggregation: tryBuildingResult(
            tree.value.columns[0].aggregation,
            type
          ),
          tableName,
          columnTypes: tree.type.columnTypes,
          columns: tree.value.columns,
          previousColumns,
          previousColumnTypes,
          rotate,
          valuePath,
          aggregations: aggregations.slice(1),
          indent,
        })
      : null;

  const children = [
    smartRow,
    ...(isExpanded || !collapsible ? newGroups : []),
  ].filter(Boolean) as DataGroup[];

  // if (isExpanded) {
  //   children = children.map((child, index) => {
  //     if (index > 0 && child.elementType === 'group') {
  //       return {
  //         ...child,
  //         column: undefined,
  //       };
  //     }
  //     return child;
  //   });
  // }

  const aggregationExpression = createAggregationExpression(
    tableName,
    previousColumns,
    previousColumnTypes,
    valuePath,
    aggregations[0]
  );

  const aggregationResult =
    tryBuildingResult(tree.value.rootAggregation, type) ?? unknownResult;

  // console.log(`<<<<<<<<<<<<<< sliceToGroup (${indent})`, { aggregationResult });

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
