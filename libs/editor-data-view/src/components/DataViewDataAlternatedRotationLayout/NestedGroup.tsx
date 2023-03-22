import { FC } from 'react';
import { DataGroup, AggregationKind } from '../../types';
import { DataViewDataGroupElement } from '../DataViewDataGroup/DataViewDataGroup';
import { DataViewTableHeader } from '../DataViewTableHeader';
import { SmartCell } from '../SmartCell';

interface NestedGroupProps {
  tableName: string;
  group: DataGroup;
  expandedGroups: string[];
  rotate: boolean;
  onChangeExpandedGroups: (expandedGroups: string[]) => void;
  aggregationTypes: Array<AggregationKind | undefined>;
  roundings: Array<string | undefined>;
  columnIndex: number;
}

export const NestedGroup: FC<NestedGroupProps> = ({
  tableName,
  group,
  expandedGroups,
  rotate,
  onChangeExpandedGroups,
  aggregationTypes,
  roundings,
  columnIndex,
}) => {
  const th = (
    <DataViewDataGroupElement
      tableName={tableName}
      element={group}
      rotate={rotate}
      expandedGroups={expandedGroups}
      aggregationType={aggregationTypes[columnIndex]}
      roundings={roundings}
      isFullWidthRow={false}
      groupLength={1}
      onChangeExpandedGroups={onChangeExpandedGroups}
      index={0}
      isFirstLevel
      Header={DataViewTableHeader}
      SmartCell={SmartCell}
    />
  );

  const children = group.children.length > 0 && (
    <table>
      {group.children.map((child, index) => (
        <NestedGroup
          key={index}
          tableName={tableName}
          group={child}
          expandedGroups={expandedGroups}
          rotate={!rotate}
          onChangeExpandedGroups={onChangeExpandedGroups}
          aggregationTypes={aggregationTypes}
          roundings={roundings}
          columnIndex={columnIndex + 1}
        />
      ))}
    </table>
  );

  return rotate ? (
    <>
      <tr>{th}</tr>
      <tr>
        <td>{children}</td>
      </tr>
    </>
  ) : (
    <tr>
      {th}
      <td>{children}</td>
    </tr>
  );
};
