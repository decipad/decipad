import { Result, SerializedType } from '@decipad/computer';
import { zip } from '@decipad/utils';
import { BehaviorSubject } from 'rxjs';
import { DataGroup } from '../../types';
import { GenerateGroup, GenerateSubSmartRow } from './generateGroup';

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
  generateGroup: GenerateGroup;
  generateSmartRow: GenerateSubSmartRow;
}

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
  generateGroup,
  generateSmartRow,
}: SliceToGroupProps): Promise<DataGroup> => {
  const selfHighlight$ = new BehaviorSubject<boolean>(false);

  const smartRow =
    (!hideSmartRow &&
      columnIndex + 1 < columnNames.length &&
      generateSmartRow({
        columns: zip(restOfTypes, restOfData),
        columnNames,
        columnIndex: columnIndex + 1,
        subProperties,
        parentHighlight$,
      })) ||
    null;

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
    Boolean
  ) as DataGroup[];

  return {
    elementType: 'group',
    id: groupId,
    value,
    type,
    children,
    collapsible: newGroup.length > 1,
    selfHighlight$,
    parentHighlight$,
    columnIndex,
  };
};
