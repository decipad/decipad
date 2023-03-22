import { FC } from 'react';
import { DataGroup, AggregationKind } from '../../types';
import { DataViewDataGroupElement } from '../DataViewDataGroup/DataViewDataGroup';
import { DataViewTableHeader } from '../DataViewTableHeader';
import { SmartCell } from '../SmartCell';

interface NestedGroupsProps {
  groups: DataGroup[];
  tableName: string;
  expandedGroups: string[];
  rotate: boolean;
  onChangeExpandedGroups: (expandedGroups: string[]) => void;
  aggregationTypes: Array<AggregationKind | undefined>;
  roundings: Array<string | undefined>;
  columnIndex: number;
}

export const NestedGroups: FC<NestedGroupsProps> = ({
  groups,
  tableName,
  expandedGroups,
  rotate,
  onChangeExpandedGroups,
  aggregationTypes,
  roundings,
  columnIndex,
}) => {
  return (
    <table>
      {rotate ? (
        <>
          <tr>
            {groups.map((group) => (
              <th>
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
                  alignRight={false}
                />
              </th>
            ))}
          </tr>
          <tr>
            {groups.map((group) => (
              <th>
                <NestedGroups
                  groups={group.children}
                  tableName={tableName}
                  expandedGroups={expandedGroups}
                  rotate={!rotate}
                  onChangeExpandedGroups={onChangeExpandedGroups}
                  aggregationTypes={aggregationTypes}
                  roundings={roundings}
                  columnIndex={columnIndex + 1}
                />
              </th>
            ))}
          </tr>
        </>
      ) : (
        groups.map((group) => (
          <tr>
            <th>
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
            </th>
            <th>
              <th>
                <NestedGroups
                  groups={group.children}
                  tableName={tableName}
                  expandedGroups={expandedGroups}
                  rotate={!rotate}
                  onChangeExpandedGroups={onChangeExpandedGroups}
                  aggregationTypes={aggregationTypes}
                  roundings={roundings}
                  columnIndex={columnIndex + 1}
                />
              </th>
            </th>
          </tr>
        ))
      )}
    </table>
  );
};
