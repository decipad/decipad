import { useEffect, useMemo, useState } from 'react';
import { Interpreter, Result, SerializedType } from '@decipad/computer';
import { AggregationKind, DataGroup } from '../../types';
import { generateGroups } from './generateGroups';
import { generateTotalGroup } from './generateTotalGroup';

const { Column } = Result;

interface LayoutPowerDataProps {
  columnNames: string[];
  columns: Interpreter.ResultTable;
  columnTypes: SerializedType[];
  aggregationTypes?: (AggregationKind | undefined)[];
  expandedGroups?: string[] | undefined;
  ungroupedColumns?: string[];
}

export const layoutPowerData = async ({
  columnNames,
  columns,
  columnTypes,
  aggregationTypes = [],
  expandedGroups = [],
  ungroupedColumns = [],
}: LayoutPowerDataProps): Promise<DataGroup[]> => {
  const sortableColumns = columns.map((column) =>
    Column.fromValues(column as Result.Comparable[])
  );

  const totalGroup = generateTotalGroup({
    columnNames,
    columns: sortableColumns,
    columnTypes,
    aggregationTypes,
  });

  const rootGroups = await generateGroups({
    columnNames,
    columnData: sortableColumns,
    columnTypes,
    aggregationTypes,
    expandedGroups,
    columnIndex: 0,
    subProperties: [],
    ungroupedColumns,
  });

  return Promise.all([
    ...rootGroups,
    ...(totalGroup != null ? [totalGroup] : []),
  ]);
};

interface UseDataViewLayoutDataProps {
  columnNames: string[];
  data: Interpreter.ResultTable;
  columnTypes: SerializedType[];
  aggregationTypes: (AggregationKind | undefined)[];
  expandedGroups: string[] | undefined;
  ungroupedColumns: string[];
}

export const useDataViewLayoutData = ({
  columnNames,
  data,
  columnTypes,
  aggregationTypes,
  expandedGroups,
  ungroupedColumns,
}: UseDataViewLayoutDataProps): DataGroup[] => {
  const dataGroups = useMemo(
    () =>
      layoutPowerData({
        columnNames,
        columns: data,
        columnTypes,
        aggregationTypes,
        expandedGroups,
        ungroupedColumns,
      }),
    [
      aggregationTypes,
      expandedGroups,
      columnNames,
      columnTypes,
      data,
      ungroupedColumns,
    ]
  );

  const [resolvedDataGroups, setResolvedDataGroups] = useState<DataGroup[]>([]);

  useEffect(() => {
    (async () => {
      setResolvedDataGroups(await dataGroups);
    })();
  }, [dataGroups]);

  return resolvedDataGroups;
};
