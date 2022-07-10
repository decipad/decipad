import {
  TableCellType,
  TableElement,
  TableHeaderElement,
} from '@decipad/editor-types';
import { getNodeString } from '@udecode/plate';
import { useMemo } from 'react';

interface TableColumn {
  name: string;
  cellType: TableCellType;
}

interface TableInfo {
  name: string;
  columns: TableColumn[];
  headers: TableHeaderElement[];
}

export const useTable = (table: TableElement): TableInfo => {
  const headers = table.children[1].children;

  const columns = useMemo(
    () =>
      headers.map((th) => ({
        name: th.children[0].text,
        cellType: th.cellType,
      })),
    [headers]
  );

  const nameElement = table.children[0].children[0];

  const name = useMemo(() => getNodeString(nameElement), [nameElement]);

  return {
    headers,
    columns,
    name,
  };
};
