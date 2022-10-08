import {
  CellValueType,
  TableColumnFormulaElement,
  TableElement,
  TableHeaderElement,
} from '@decipad/editor-types';
import { useBlockSelector } from '@decipad/react-contexts';
import { getNodeString } from '@udecode/plate';
import { useColumnsInferredTypes } from './useColumnsInferredTypes';

export interface TableColumn {
  blockId: string;
  name: string;
  cellType: CellValueType;
}

export interface TableInfo {
  name: string;
  columns: TableColumn[];
  headers: TableHeaderElement[];
  formulas: TableColumnFormulaElement[];
  rowCount: number;
}

export const useTable = (element: TableElement): TableInfo | undefined => {
  const { types: columnTypes } = useColumnsInferredTypes(element);

  return useBlockSelector(element, (el) => {
    return {
      name: getNodeString(el.children[0].children[0]),
      headers: el.children[1]?.children ?? [],
      columns:
        el.children[1]?.children.map((th, index) => ({
          blockId: th.id,
          name: getNodeString(th),
          cellType: columnTypes[index] ?? { kind: 'nothing' },
        })) ?? [],
      formulas: el.children[0].children.slice(1) as TableColumnFormulaElement[],
      rowCount: el.children.length - 2,
    };
  });
};
