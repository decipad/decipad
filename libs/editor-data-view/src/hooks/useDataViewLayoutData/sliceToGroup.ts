import {
  type Value,
  type SerializedType,
  type Result,
} from '@decipad/remote-computer';
import { type DataGroup } from '../../types';
import { type GenerateGroups } from './generateGroups';
import { type GenerateSmartRow } from './generateSmartRow';

interface SliceToGroupProps {
  tree: Result.Result<'tree'>;
  isExpanded: boolean;
  value: Value.Value;
  type: SerializedType;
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
  tree,
  isExpanded,
  value,
  type,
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
    tree,
    columnIndex: columnIndex + 1,
    parentGroupId: groupId,
    preventExpansion,
    rotate,
  });

  const collapsible = newGroups.length > 1;

  const smartRow =
    !hideSmartRow && collapsible
      ? generateSmartRow({
          columnTypes: tree.type.columnTypes,
          columns: tree.value.columns,
          rotate,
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
  };
};
