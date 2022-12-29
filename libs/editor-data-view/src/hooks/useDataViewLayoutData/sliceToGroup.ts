import { Result, SerializedType } from '@decipad/computer';
import { BehaviorSubject } from 'rxjs';
import { DataGroup, PreviousColumns, VirtualColumn } from '../../types';
import { GenerateGroups, GenerateSubSmartRow } from './generateGroups';

interface SliceToGroupProps {
  isExpanded: boolean;
  value: Result.Comparable;
  type: SerializedType;
  hideSmartRow: boolean;
  columns: VirtualColumn[];
  groupId: string;
  columnIndex: number;
  parentHighlight$?: BehaviorSubject<boolean>;
  previousColumns: PreviousColumns;
  generateGroups: GenerateGroups;
  generateSmartRow: GenerateSubSmartRow;
}

export const sliceToGroup = async ({
  isExpanded,
  value,
  type,
  columns,
  hideSmartRow,
  groupId,
  columnIndex,
  parentHighlight$,
  previousColumns,
  generateGroups,
  generateSmartRow,
}: SliceToGroupProps): Promise<DataGroup> => {
  console.log('sliceToGroup previousColumns', previousColumns);
  const selfHighlight$ = new BehaviorSubject<boolean>(false);

  const newGroups = await generateGroups({
    columns,
    columnIndex: columnIndex + 1,
    previousColumns,
    parentHighlight$: selfHighlight$,
    parentGroupId: groupId,
  });

  const expandable = newGroups.length > 1;

  console.log('sliceToGroup: columns.length', columns.length);

  const smartRow =
    (!hideSmartRow &&
      expandable &&
      columnIndex + 1 < columns.length &&
      generateSmartRow({
        columns,
        columnIndex: columnIndex + 1,
        previousColumns,
        parentHighlight$,
      })) ||
    null;

  const children = [
    smartRow,
    ...(isExpanded || !expandable ? newGroups : []),
  ].filter(Boolean) as DataGroup[];

  return {
    elementType: 'group',
    id: groupId,
    value,
    type,
    children,
    collapsible: expandable,
    selfHighlight$,
    parentHighlight$,
    columnIndex,
  };
};
