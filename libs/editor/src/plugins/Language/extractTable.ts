import { Node } from 'slate';
import { AST } from '@decipad/language';
import { zip } from '@decipad/utils';

import {
  AnyRow,
  DataTR,
  InteractiveTable,
  isColumnNamesTr,
  isDataTr,
  isTitleTr,
} from '../../utils/tableTypes';
import { astNode } from './common';

function getVariableName(rows: AnyRow[]): string | null {
  const titleTr = rows.find(isTitleTr);
  const titleTh = titleTr?.children?.[0];

  if (titleTh) {
    return Node.string(titleTh) || null;
  }
  return null;
}

function extractColumnNames(rows: AnyRow[]): string[] | null {
  const columnNamesTr = rows.find(isColumnNamesTr);
  const columnNames = columnNamesTr?.children.map(
    (th) => Node.string(th) || null
  );

  if (columnNames?.every((name) => name != null)) {
    return columnNames as string[];
  }
  return null;
}

function getTableNode(columnNames: string[], dataRows: DataTR[]): AST.Table {
  const columns: AST.Column[] = columnNames.map((_, columnIndex) => {
    const colContents: AST.Expression[] = dataRows.map((row) => {
      const cell = Node.string(row.children[columnIndex]);
      return astNode('literal', 'string' as const, cell, null);
    });

    return astNode('column', colContents);
  });

  const cols: (AST.Column | AST.ColDef)[] = [];
  for (const [colName, colValue] of zip(columnNames, columns)) {
    cols.push(astNode('coldef', colName));
    cols.push(colValue);
  }

  return astNode('table', ...cols);
}

export interface ExtractedTable {
  name: string;
  node: AST.Table;
}

const weakMapMemoize = (
  fn: (arg: InteractiveTable) => ExtractedTable | null
) => {
  const cache = new WeakMap<InteractiveTable, ExtractedTable | null>();

  return (arg: InteractiveTable) => {
    const cached = cache.get(arg) ?? fn(arg);
    cache.set(arg, cached);
    return cached;
  };
};

export const extractTable = weakMapMemoize(
  (block: InteractiveTable): ExtractedTable | null => {
    const variableName = getVariableName(block.children);
    const columnNames = extractColumnNames(block.children);
    const dataRows = block.children.filter(isDataTr);

    if (variableName && dataRows.length && columnNames) {
      return {
        name: variableName,
        node: getTableNode(columnNames, dataRows),
      };
    }
    return null;
  }
);
