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
import pSeries from 'p-series';

export interface GenerateGroupsProps {
  isRoot: boolean;
  tableName: string;
  tree: Result.Result<'tree'>;
  previousColumns: Array<Value.TreeColumn>;
  previousColumnTypes: Array<SerializedType>;
  valuePath: Array<Result.OneResult>;
  aggregations: Array<string | undefined>;
  parentGroupId?: string;
  preventExpansion: boolean;
  rotate: boolean;
  indent?: number;
}

export type GenerateGroups = (
  props: GenerateGroupsProps
) => Promise<DataGroup[]>;

export const generateGroups = async ({
  isRoot,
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
  indent = 0,
}: GenerateGroupsProps & {
  expandedGroups?: string[];
}): Promise<DataGroup[]> => {
  if (!(tree.value instanceof Value.Tree) || tree.value.children.length === 0) {
    return [];
  }
  console.log(`>>>>>>>>>>>>>> generateGroups (${indent})`, {
    isRoot,
    tableName,
    valuePath,
    previousColumnTypes,
    previousColumns,
    aggregations,
  });
  const nextPreviousColumns = isRoot
    ? previousColumns
    : [...previousColumns, tree.value.columns[0]];
  const nextPreviousColumnTypes = isRoot
    ? previousColumnTypes
    : [...previousColumnTypes, tree.type.columnTypes[0]];
  const dataGroups = await pSeries(
    tree.value.children.map((child) => async (): Promise<DataGroup> => {
      const groupId = `${parentGroupId}/${await generateHash(child)}`;
      const isExpanded = expandedGroups.includes(groupId);
      const hideSmartRow = child.columns.every(
        (col) => col.aggregation == null
      );
      const type = tree.type.columnTypes[0];
      const subTree: Result.Result<'tree'> = buildResult(
        {
          kind: 'tree',
          columnTypes: isRoot
            ? tree.type.columnTypes
            : tree.type.columnTypes.slice(1),
          columnNames: isRoot
            ? tree.type.columnNames
            : tree.type.columnNames.slice(1),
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
        valuePath: isRoot ? valuePath : valuePath.concat(child.root),
        isExpanded,
        hideSmartRow,
        generateGroups,
        preventExpansion,
        rotate,
        generateSmartRow,
        replicaCount: child.originalCardinality,
        aggregations,
        indent,
      });
    })
  );

  // console.log(`<<<<<<<<<<<<<< generateGroups (${indent})`);

  return dataGroups;
};
