import { Result } from '@decipad/remote-computer';
import { DataGroup } from '../../types';
import { generateHash } from '@decipad/editor-utils';
import { sliceToGroup } from './sliceToGroup';
import { generateSmartRow } from './generateSmartRow';

export interface GenerateGroupsProps {
  tree: Result.Result<'tree'>;
  columnIndex: number;
  parentGroupId?: string;
  preventExpansion: boolean;
  rotate: boolean;
}

export type GenerateGroups = (
  props: GenerateGroupsProps
) => Promise<DataGroup[]>;

export const generateGroups = async ({
  tree,
  expandedGroups = [],
  columnIndex,
  parentGroupId = '',
  preventExpansion,
  rotate,
}: GenerateGroupsProps & {
  expandedGroups?: string[];
}): Promise<DataGroup[]> =>
  Promise.all(
    tree.value.children.map(async (child): Promise<DataGroup> => {
      const groupId = `${parentGroupId}/${await generateHash(child)}`;
      const isExpanded = expandedGroups.includes(groupId);
      const showSmartRow = child.columns.some((col) => col.aggregation != null);
      const type = tree.type.columnTypes[columnIndex];
      const subTree: Result.Result<'tree'> = {
        value: child,
        type: {
          kind: 'tree',
          columnTypes: tree.type.columnTypes.slice(columnIndex + 1),
          columnNames: tree.type.columnNames.slice(columnIndex + 1),
        },
      };
      return sliceToGroup({
        tree: subTree,
        groupId,
        columnIndex,
        type,
        value: child.root,
        isExpanded,
        hideSmartRow: !showSmartRow,
        generateGroups,
        preventExpansion,
        rotate,
        generateSmartRow,
        replicaCount: child.originalCardinality,
      });
    })
  );
