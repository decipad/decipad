import { FC, MouseEvent } from 'react';
import { CodeResult, DataViewTableHeader } from '@decipad/ui';
import { Result, SerializedType } from '@decipad/computer';
import { ValueCell } from '../../types';

interface DataViewTableHeaderProps {
  type?: SerializedType;
  value?: ValueCell;
  rowSpan?: number;
  colSpan?: number;
  collapsible?: boolean;
  onHover: (hover: boolean) => void;
  hover: boolean;
  alignRight?: boolean;
  collapsedGroups: string[];
  onChangeCollapsedGroups: (collapsedGroups: string[]) => void;
  groupId: string;
}

export const DataViewHeader: FC<DataViewTableHeaderProps> = ({
  type,
  value,
  rowSpan = 1,
  colSpan = 1,
  onHover,
  hover,
  alignRight,
  collapsedGroups,
  onChangeCollapsedGroups,
  groupId,
  collapsible,
}) => {
  if (type == null || value == null) {
    return null;
  }

  const handleCollapseGroupButtonPress = (
    e: MouseEvent<HTMLDivElement, globalThis.MouseEvent>
  ): void => {
    e.stopPropagation();

    const matchingGroupIndex = collapsedGroups.indexOf(groupId);

    if (matchingGroupIndex !== -1) {
      return onChangeCollapsedGroups(
        collapsedGroups.filter((id) => id !== groupId)
      );
    }

    return onChangeCollapsedGroups([...collapsedGroups, groupId]);
  };

  return (
    <DataViewTableHeader
      hover={hover}
      rowSpan={rowSpan}
      colSpan={colSpan}
      onHover={onHover}
      alignRight={alignRight}
    >
      {collapsible ? (
        <div onClick={(e) => handleCollapseGroupButtonPress(e)}>Hide</div>
      ) : null}
      <CodeResult
        value={value as Result.Result['value']}
        variant="inline"
        type={type}
      />
    </DataViewTableHeader>
  );
};
