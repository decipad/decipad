import { type SerializedType, type Result } from '@decipad/remote-computer';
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
  valuePath: Array<Result.OneResult>;
  hideSmartRow: boolean;
  groupId: string;
  columnIndex: number;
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
  valuePath,
  hideSmartRow,
  groupId,
  columnIndex,
  generateGroups,
  generateSmartRow,
  preventExpansion,
  rotate,
  replicaCount,
}: SliceToGroupProps): Promise<DataGroup> => {
  const newGroups = await generateGroups({
    tableName,
    tree,
    valuePath,
    columnIndex: columnIndex + 1,
    parentGroupId: groupId,
    preventExpansion,
    rotate,
  });

  const collapsible = newGroups.length > 1;

  const smartRow =
    !hideSmartRow && collapsible
      ? generateSmartRow({
          tableName,
          columnTypes: tree.type.columnTypes,
          columns: tree.value.columns,
          previousColumns: tree.value.columns.slice(0, columnIndex),
          previousColumnTypes: tree.type.columnTypes.slice(0, columnIndex),
          rotate,
          valuePath,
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
          type: tree.type.columnTypes[columnIndex],
          value: tree.value.columns[0].aggregation,
        } as Result.Result)
      : undefined,
    aggregationExpression: aggregationExpression(
      tableName,
      tree.value.columns,
      tree.type.columnTypes,
      valuePath
    ),
  };
};
