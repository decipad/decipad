import { useEffect, useState } from 'react';
import { Column, DataGroup } from '../types';
import { groupsToColumns } from '../utils/groupsToColumns';

export const useGroupsToColumns = (groups: DataGroup[]): Column[] => {
  const [columns, setColumns] = useState<Column[]>([]);

  useEffect(() => {
    let canceled = false;
    (async () => {
      const newColumns = await groupsToColumns(groups);
      if (!canceled) {
        setColumns(newColumns);
      }
    })();

    return () => {
      canceled = true;
    };
  }, [groups]);

  return columns;
};
