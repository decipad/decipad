import {
  Result,
  SerializedType,
  Value,
  buildResult,
} from '@decipad/remote-computer';
import { DataGroup } from '../../types';
import { generateHash } from '@decipad/editor-utils';
import { sliceToGroup } from './sliceToGroup';
import { generateSmartRow } from './generateSmartRow';

export interface GenerateGroupsProps {
  tableName: string;
  tree: Result.Result<'tree'>;
  previousColumns: Array<Value.TreeColumn>;
  previousColumnTypes: Array<SerializedType>;
  valuePath: Array<Result.OneResult>;
  aggregations: Array<string | undefined>;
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
  previousColumns,
  previousColumnTypes,
  valuePath,
  aggregations,
  expandedGroups = [],
  parentGroupId = '',
  preventExpansion,
  rotate,
}: GenerateGroupsProps & {
  expandedGroups?: string[];
}): Promise<DataGroup[]> => {
  if (!(tree.value instanceof Value.Tree)) {
    return [];
  }
  const nextPreviousColumns = [...previousColumns, tree.value.columns[0]];
  const nextPreviousColumnTypes = [
    ...previousColumnTypes,
    tree.type.columnTypes[0],
  ];
  return Promise.all(
    tree.value.children.map(async (child): Promise<DataGroup> => {
      const groupId = `${parentGroupId}/${await generateHash(child)}`;
      const isExpanded = expandedGroups.includes(groupId);
      const hideSmartRow = child.columns.every(
        (col) => col.aggregation == null
      );
      const type = tree.type.columnTypes[0];
      const subTree: Result.Result<'tree'> = buildResult(
        {
          kind: 'tree',
          columnTypes: tree.type.columnTypes.slice(1),
          columnNames: tree.type.columnNames.slice(1),
        },
        child
      );

      return sliceToGroup({
        tableName,
        tree: subTree,
        groupId,
        type,
        previousColumns: nextPreviousColumns,
        previousColumnTypes: nextPreviousColumnTypes,
        value: child.root,
        valuePath: valuePath.concat(child.root),
        isExpanded,
        hideSmartRow,
        generateGroups,
        preventExpansion,
        rotate,
        generateSmartRow,
        replicaCount: child.originalCardinality,
        aggregations: aggregations.slice(1),
      });
    })
  );
};
