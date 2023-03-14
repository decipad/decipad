import { AggregationKind, DataGroup, VirtualColumn } from '../../types';
import { generateGroups } from './generateGroups';
import { generateTotalGroup } from './generateTotalGroup';

interface LayoutPowerDataProps {
  columns: VirtualColumn[];
  aggregationTypes: Array<AggregationKind | undefined>;
  expandedGroups: string[] | undefined;
  includeTotal?: boolean;
}

export const layoutPowerData = async ({
  columns,
  aggregationTypes,
  expandedGroups,
  includeTotal = true,
}: LayoutPowerDataProps): Promise<DataGroup[]> => {
  const rootGroups = await generateGroups({
    columns,
    aggregationTypes,
    expandedGroups,
    columnIndex: 0,
    previousColumns: [],
  });

  const totalGroup =
    includeTotal &&
    generateTotalGroup({
      columns,
      aggregationTypes,
    });

  return Promise.all([...rootGroups, ...(totalGroup ? [totalGroup] : [])]);
};
