import { FC, ReactNode } from 'react';
import { Spinner } from '@decipad/ui';
import { AggregationKind, Column } from '../../types';
import { useDataViewLayoutData } from '../../hooks';
import { NestedGroups } from './NestedGroups';

export interface DataViewDataAlternatedRotationLayoutProps {
  blockId: string;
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
  blockId,
  tableName,
  columns,
  aggregationTypes,
  roundings,
  expandedGroups = [],
  onChangeExpandedGroups,
  rotate,
}) => {
  const groups = useDataViewLayoutData({
    blockId,
    tableName,
    columns,
    aggregationTypes,
    roundings,
    expandedGroups,
    includeTotal: true,
    preventExpansion: rotate,
    rotate,
  });

  return (
    <tr>
      <td>
        {groups ? (
          <NestedGroups
            tableName={tableName}
            aggregationTypes={aggregationTypes}
            groups={groups}
            expandedGroups={expandedGroups}
            onChangeExpandedGroups={onChangeExpandedGroups}
            rotate={rotate}
            columnIndex={0}
          />
        ) : (
          <Spinner />
        )}
      </td>
    </tr>
  );
};
