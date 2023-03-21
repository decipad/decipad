import { FC, ReactNode } from 'react';
import { AggregationKind, Column } from '../../types';
import { useDataViewLayoutData } from '../../hooks';
import { NestedGroup } from './NestedGroup';

export interface DataViewDataAlternatedRotationLayoutProps {
  tableName: string;
  columns: Column[];
  aggregationTypes: Array<AggregationKind | undefined>;
  roundings: Array<string | undefined>;
  expandedGroups: string[] | undefined;
  onChangeExpandedGroups: (expandedGroups: string[]) => void;
  rotate: boolean;
  headers: ReactNode[];
}

export const DataViewDataAlternatedRotationLayout: FC<
  DataViewDataAlternatedRotationLayoutProps
> = ({
  tableName,
  columns,
  aggregationTypes,
  roundings,
  expandedGroups = [],
  onChangeExpandedGroups,
  rotate,
}) => {
  console.log('columns', columns);
  const groups = useDataViewLayoutData({
    tableName,
    columns,
    aggregationTypes,
    roundings,
    expandedGroups,
    includeTotal: true,
    preventExpansion: rotate,
    rotate,
  });

  console.log('groups', groups);

  return (
    <>
      {groups.map((group, index) => (
        <NestedGroup
          key={index}
          tableName={tableName}
          aggregationTypes={aggregationTypes}
          group={group}
          expandedGroups={expandedGroups}
          onChangeExpandedGroups={onChangeExpandedGroups}
          rotate={rotate}
          roundings={roundings}
        />
      ))}
    </>
  );
};
