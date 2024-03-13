import { Result, buildResult } from '@decipad/remote-computer';
import { DataGroup } from '../../types';
import { generateHash } from '@decipad/editor-utils';
import { sliceToGroup } from './sliceToGroup';
import { generateSmartRow } from './generateSmartRow';

export interface GenerateGroupsProps {
  tableName: string;
  tree: Result.Result<'tree'>;
  valuePath: Array<Result.Result>;
  columnIndex: number;
  parentGroupId?: string;
  preventExpansion: boolean;
  rotate: boolean;
}

export type GenerateGroups = (
  props: GenerateGroupsProps
) => Promise<DataGroup[]>;

export const generateGroups = async ({
  tableName,
  tree,
  valuePath,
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
      const subTree: Result.Result<'tree'> = buildResult(
        {
          kind: 'tree',
          columnTypes: tree.type.columnTypes.slice(columnIndex + 1),
          columnNames: tree.type.columnNames.slice(columnIndex + 1),
        },
        child
      );

      return sliceToGroup({
        tableName,
        tree: subTree,
        groupId,
        columnIndex,
        type,
        value: child.root,
        valuePath: valuePath.concat(
          buildResult(tree.type.columnTypes[0], child.root)
        ),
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
