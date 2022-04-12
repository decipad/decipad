import {
  BaseElement,
  ELEMENT_TR,
  ELEMENT_TH,
  ELEMENT_TD,
  TableHeaderElement,
  TableRowElement,
  TableElement,
  ELEMENT_TABLE_CAPTION,
} from '@decipad/editor-types';
import {
  Descendant,
  Editor,
  Element,
  NodeEntry,
  Transforms,
  Node,
  Path,
  Text,
} from 'slate';

const normalizeTableStructure = (
  editor: Editor,
  [node, path]: NodeEntry<TableElement>
): boolean => {
  const [caption, header, ...body] = node.children;

  // caption
  if (!caption) {
    Transforms.insertNodes(
      editor,
      {
        type: ELEMENT_TABLE_CAPTION,
        children: [{ text: '' }],
      } as unknown as Node,
      { at: [...path, 0] }
    );
    return true;
  }
  if (caption.type !== ELEMENT_TABLE_CAPTION) {
    Transforms.delete(editor, { at: [...path, 0] });
    return true;
  }

  // header
  if (!header) {
    Transforms.insertNodes(
      editor,
      {
        type: ELEMENT_TR,
        children: [
          {
            type: ELEMENT_TH,
            cellType: {
              kind: 'string',
            },
            children: [{ text: '' }],
          },
        ],
      } as unknown as Node,
      { at: [...path, 1] }
    );
    return true;
  }

  if (header.type !== ELEMENT_TR) {
    Transforms.delete(editor, { at: [...path, 1] });
    return true;
  }

  // body
  let rowIndex = -1;
  for (const row of body) {
    rowIndex += 1;
    if (row.type !== ELEMENT_TR) {
      Transforms.delete(editor, { at: [...path, 2 + rowIndex] });
    }
  }

  return false;
};

const normalizeTableHeaderCell = (
  editor: Editor,
  path: Path,
  th: BaseElement
): boolean => {
  if (th.type !== ELEMENT_TH) {
    const replaceWith: Partial<TableHeaderElement> = {
      type: ELEMENT_TH,
    };
    Transforms.setNodes(editor, replaceWith, {
      at: path,
    });
    return true;
  }

  if (!(th as TableHeaderElement).cellType) {
    const insert: Partial<TableHeaderElement> = {
      cellType: { kind: 'string' },
    };
    Transforms.setNodes(editor, insert, {
      at: path,
    });
    return true;
  }

  let childIndex = -1;
  for (const el of th.children || []) {
    childIndex += 1;
    if (!Text.isText(el)) {
      Transforms.unwrapNodes(editor, { at: [...path, childIndex] });
      return true;
    }
  }

  return false;
};

const normalizeTableHeaderRow = (
  editor: Editor,
  [node, path]: NodeEntry<Element>
): boolean => {
  const headerRow = node.children[1] as BaseElement;
  const headerRowPath = [...path, 1];
  if (headerRow.type !== ELEMENT_TR) {
    Transforms.setNodes(editor, { type: ELEMENT_TR } as Partial<Descendant>, {
      at: headerRowPath,
    });
    return true;
  }

  let thIndex = -1;
  for (const th of headerRow.children as BaseElement[]) {
    thIndex += 1;
    const thPath = [...headerRowPath, thIndex];
    if (normalizeTableHeaderCell(editor, thPath, th)) {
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

  let childIndex = -1;
  for (const el of node.children || []) {
    childIndex += 1;
    if (!Text.isText(el)) {
      Transforms.unwrapNodes(editor, { at: [...path, childIndex] });
      return true;
    }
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
  let rowIndex = 1;
  for (const row of node.children.slice(2) as BaseElement[]) {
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
  for (const row of node.children.slice(1)) {
    rowIndex += 1;
    if (!Element.isElement(row)) {
      return false;
    }
    const rowChildCount = row.children?.length;
    if (rowIndex === 0 && columnCount < 0) {
      columnCount = rowChildCount;
    } else if (columnCount >= 0) {
      if (rowChildCount > columnCount) {
        const deleteAt = [...path, rowIndex + 1, columnCount];
        Transforms.delete(editor, { at: deleteAt });
        return true;
      }
      if (rowChildCount < columnCount) {
        const insertAt = [...path, rowIndex + 1, rowChildCount];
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

const normalizeTableRowCount = (
  editor: Editor,
  [, path]: NodeEntry<Element>
): boolean => {
  const firstDataRowPath = [...path, 2];
  if (!Editor.hasPath(editor, firstDataRowPath)) {
    Transforms.insertNodes(
      editor,
      {
        type: ELEMENT_TR,
        children: [
          {
            type: ELEMENT_TD,
            children: [{ text: '' }],
          } as Node,
        ],
      } as Node,
      { at: firstDataRowPath }
    );
    return true;
  }
  return false;
};

export const normalizeTable = (
  editor: Editor,
  entry: NodeEntry<TableElement>
): boolean => {
  return (
    normalizeTableStructure(editor, entry) ||
    normalizeTableHeaderRow(editor, entry) ||
    normalizeTableDataRows(editor, entry) ||
    normalizeTableRowColumnCount(editor, entry) ||
    normalizeTableRowCount(editor, entry)
  );
};
