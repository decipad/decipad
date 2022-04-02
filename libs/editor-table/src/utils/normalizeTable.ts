/* eslint-disable no-console */
import {
  BaseElement,
  ELEMENT_TR,
  ELEMENT_TH,
  ELEMENT_TD,
  TableHeaderElement,
  TableRowElement,
  TableElement,
} from '@decipad/editor-types';
import {
  Descendant,
  Editor,
  Element,
  NodeEntry,
  Transforms,
  Node,
} from 'slate';

type ElementWithVariableName = Element & { variableName: string };

const normalizeTableNode = (
  editor: Editor,
  [node, path]: NodeEntry<TableElement>
): boolean => {
  if (
    typeof (node as unknown as ElementWithVariableName).variableName !==
    'string'
  ) {
    Transforms.setNodes(editor, { variableName: '' } as Partial<Node>, {
      at: path,
    });
    return true;
  }
  return false;
};

const normalizeTableHeaderRow = (
  editor: Editor,
  [node, path]: NodeEntry<Element>
): boolean => {
  if (node.children.length < 1) {
    Transforms.insertNodes(
      editor,
      {
        type: ELEMENT_TR,
        children: [{ text: '' }],
      } as unknown as Node,
      { at: [...path, 0] }
    );
    return true;
  }
  const headerRow = node.children[0] as BaseElement;
  const headerRowPath = [...path, 0];
  if (headerRow.type !== ELEMENT_TR) {
    Transforms.setNodes(editor, { type: ELEMENT_TR } as Partial<Descendant>, {
      at: headerRowPath,
    });
    return true;
  }

  for (const th of headerRow.children as BaseElement[]) {
    const thPath = [...headerRowPath, 0];
    if (th.type !== ELEMENT_TH) {
      const replaceWith: Partial<TableHeaderElement> = {
        type: ELEMENT_TH,
      };
      Transforms.setNodes(editor, replaceWith, {
        at: thPath,
      });
      return true;
    }

    if (!(th as TableHeaderElement).cellType) {
      const insert: Partial<TableHeaderElement> = {
        cellType: { kind: 'string' },
      };
      Transforms.setNodes(editor, insert, {
        at: thPath,
      });
      return true;
    }
  }

  return false;
};

const normalizeTableDataCell = (
  editor: Editor,
  [node, path]: NodeEntry<BaseElement>
): boolean => {
  if (node.type !== ELEMENT_TD) {
    Transforms.setNodes(editor, { type: ELEMENT_TD } as Partial<Node>, {
      at: path,
    });
    return true;
  }

  return false;
};

const normalizeTableDataRow = (
  editor: Editor,
  [node, path]: NodeEntry<TableRowElement>
): boolean => {
  let cellIndex = -1;
  for (const cell of node.children as BaseElement[]) {
    cellIndex += 1;
    if (normalizeTableDataCell(editor, [cell, [...path, cellIndex]])) {
      return true;
    }
  }
  return false;
};

const normalizeTableDataRows = (
  editor: Editor,
  [node, path]: NodeEntry<Element>
): boolean => {
  let rowIndex = 0;
  for (const row of node.children.slice(1) as BaseElement[]) {
    rowIndex += 1;
    const rowPath = [...path, rowIndex];
    if (row.type !== ELEMENT_TR) {
      Transforms.setNodes(editor, { type: ELEMENT_TR } as Partial<Node>, {
        at: rowPath,
      });
      return true;
    }
    if (normalizeTableDataRow(editor, [row as TableRowElement, rowPath])) {
      return true;
    }
  }
  return false;
};

const normalizeTableRowColumnCount = (
  editor: Editor,
  [node, path]: NodeEntry<Element>
): boolean => {
  let rowIndex = -1;
  let columnCount = -1;
  for (const row of node.children) {
    rowIndex += 1;
    if (!Element.isElement(row)) {
      return false;
    }
    const rowChildCount = row.children?.length;
    if (rowIndex === 0 && columnCount < 0) {
      columnCount = rowChildCount;
    } else if (columnCount >= 0) {
      if (rowChildCount > columnCount) {
        const deleteAt = [...path, rowIndex, columnCount];
        Transforms.delete(editor, { at: deleteAt });
        return true;
      }
      if (rowChildCount < columnCount) {
        const insertAt = [...path, rowIndex, rowChildCount];
        Transforms.insertNodes(
          editor,
          {
            type: ELEMENT_TD,
            children: [{ text: '' }],
          } as Node,
          { at: insertAt }
        );
        return true;
      }
    }
  }
  return false;
};

export const normalizeTable = (
  editor: Editor,
  entry: NodeEntry<TableElement>
): boolean => {
  return (
    normalizeTableNode(editor, entry) ||
    normalizeTableHeaderRow(editor, entry) ||
    normalizeTableDataRows(editor, entry) ||
    normalizeTableRowColumnCount(editor, entry)
  );
};
