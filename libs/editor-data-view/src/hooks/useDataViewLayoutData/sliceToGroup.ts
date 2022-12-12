import { Result, SerializedType } from '@decipad/computer';
import { zip } from '@decipad/utils';
import { BehaviorSubject } from 'rxjs';
import { DataGroup } from '../../types';
<<<<<<< HEAD
import { GenerateGroup, GenerateSubSmartRow } from './generateGroup';
=======
import { GenerateGroups, GenerateSubSmartRow } from './generateGroups';
>>>>>>> main

interface SliceToGroupProps {
  isExpanded: boolean;
  value: Result.Comparable;
  type: SerializedType;
  hideSmartRow: boolean;
  columnNames: string[];
  restOfData: Result.ColumnLike<Result.Comparable>[];
  restOfTypes: SerializedType[];
  groupId: string;
  columnIndex: number;
  parentHighlight$?: BehaviorSubject<boolean>;
  subProperties: {
    type: SerializedType;
    value: Result.Comparable;
    name: string;
  }[];
<<<<<<< HEAD
  generateGroup: GenerateGroup;
  generateSmartRow: GenerateSubSmartRow;
}

=======
  generateGroups: GenerateGroups;
  generateSmartRow: GenerateSubSmartRow;
}

const isLeaf = (group: DataGroup) => group.children.length === 0;

>>>>>>> main
export const sliceToGroup = async ({
  isExpanded,
  restOfData,
  value,
  type,
  columnNames,
  restOfTypes,
  hideSmartRow,
  groupId,
  columnIndex,
  parentHighlight$,
  subProperties,
<<<<<<< HEAD
  generateGroup,
=======
  generateGroups,
>>>>>>> main
  generateSmartRow,
}: SliceToGroupProps): Promise<DataGroup> => {
  const selfHighlight$ = new BehaviorSubject<boolean>(false);

<<<<<<< HEAD
  const smartRow =
    (!hideSmartRow &&
=======
  const newGroups = await generateGroups({
    columnNames,
    columnData: restOfData,
    columnTypes: restOfTypes,
    columnIndex: columnIndex + 1,
    subProperties,
    parentHighlight$: selfHighlight$,
    parentGroupId: groupId,
  });

  const collapsible = newGroups.length > 0 && !newGroups.some(isLeaf);

  const smartRow =
    (!hideSmartRow &&
      collapsible &&
>>>>>>> main
      columnIndex + 1 < columnNames.length &&
      generateSmartRow({
        columns: zip(restOfTypes, restOfData),
        columnNames,
        columnIndex: columnIndex + 1,
        subProperties,
        parentHighlight$,
      })) ||
    null;

<<<<<<< HEAD
  const newGroup = await generateGroup({
    columnNames,
    columnData: restOfData,
    columnTypes: restOfTypes,
    columnIndex: columnIndex + 1,
    subProperties,
    parentHighlight$: selfHighlight$,
    parentGroupId: groupId,
  });

  const children = [smartRow, ...(isExpanded ? newGroup : [])].filter(
=======
  const children = [smartRow, ...(isExpanded ? newGroups : [])].filter(
>>>>>>> main
    Boolean
  ) as DataGroup[];

  return {
    elementType: 'group',
    id: groupId,
    value,
    type,
    children,
<<<<<<< HEAD
    collapsible: newGroup.length > 1,
=======
    collapsible,
>>>>>>> main
    selfHighlight$,
    parentHighlight$,
    columnIndex,
  };
};
