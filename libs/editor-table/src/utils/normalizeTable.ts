import {
  BaseElement,
  ELEMENT_TABLE_CAPTION,
  ELEMENT_TD,
  ELEMENT_TH,
  ELEMENT_TR,
  MyNodeEntry,
  TableElement,
  TableHeaderElement,
  TableRowElement,
} from '@decipad/editor-types';
import { normalizeIdentifierElement } from '@decipad/editor-utils';
import { Descendant, Element, ElementEntry, Node, Path } from 'slate';
import {
  deleteText,
  getNodeChildren,
  hasNode,
  insertNodes,
  isElement,
  isText,
  setNodes,
  TEditor,
  TNodeEntry,
  unwrapNodes,
  Value,
  wrapNodes,
} from '@udecode/plate';

const normalizeTableStructure = (
  editor: TEditor<Value>,
  [node, path]: TNodeEntry<TableElement>
): boolean => {
  const [caption, header, ...body] = node.children;

  // caption
  if (!caption) {
    insertNodes(
      editor,
      {
        id: node.id,
        type: ELEMENT_TABLE_CAPTION,
        children: [{ text: '' }],
      } as unknown as Node,
      { at: [...path, 0] }
    );
    return true;
  }
  if (caption.type !== ELEMENT_TABLE_CAPTION) {
    deleteText(editor, { at: [...path, 0] });
    return true;
  }

  // header
  if (!header) {
    insertNodes(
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
    deleteText(editor, { at: [...path, 1] });
    return true;
  }

  // body
  let rowIndex = -1;
  for (const row of body) {
    rowIndex += 1;
    if (row.type !== ELEMENT_TR) {
      deleteText(editor, { at: [...path, 2 + rowIndex] });
    }
  }

  return false;
};

const normalizeTableCaption = (
  editor: TEditor<Value>,
  entry: MyNodeEntry
): boolean => {
  const [caption, path] = entry;
  if (isText(caption)) {
    wrapNodes(
      editor,
      {
        type: ELEMENT_TABLE_CAPTION,
        children: [caption],
      } as BaseElement,
      {
        at: path,
      }
    );
    return true;
  }

  return normalizeIdentifierElement(editor, entry as ElementEntry);
};

const normalizeTableHeaderCell = (
  editor: TEditor<Value>,
  path: Path,
  th: BaseElement
): boolean => {
  if (isText(th)) {
    wrapNodes(
      editor,
      {
        id: th.id,
        type: ELEMENT_TABLE_CAPTION,
        children: [th],
      } as BaseElement,
      {
        at: path,
      }
    );
    return true;
  }

  if (isElement(th) && th.type !== ELEMENT_TH) {
    const replaceWith: Partial<TableHeaderElement> = {
      type: ELEMENT_TH,
    };
    setNodes(editor, replaceWith, {
      at: path,
    });
    return true;
  }

  if (!(th as TableHeaderElement).cellType) {
    const insert: Partial<TableHeaderElement> = {
      cellType: { kind: 'string' },
    };
    setNodes(editor, insert, {
      at: path,
    });
    return true;
  }

  let childIndex = -1;
  for (const el of th.children || []) {
    childIndex += 1;
    if (!isText(el)) {
      unwrapNodes(editor, { at: [...path, childIndex] });
      return true;
    }
  }

  return normalizeIdentifierElement(editor, [th, path]);
};

const normalizeTableHeaderRow = (
  editor: TEditor<Value>,
  [node, path]: TNodeEntry<Element>
): boolean => {
  const headerRow = node.children[1] as BaseElement;
  const headerRowPath = [...path, 1];
  if (headerRow.type !== ELEMENT_TR) {
    setNodes(editor, { type: ELEMENT_TR } as Partial<Descendant>, {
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
  editor: TEditor<Value>,
  [node, path]: TNodeEntry<BaseElement>
): boolean => {
  if (isText(node)) {
    wrapNodes(
      editor,
      {
        id: node.id,
        type: ELEMENT_TD,
        children: [node],
      } as BaseElement,
      {
        at: path,
      }
    );
    return true;
  }

  if (node.type !== ELEMENT_TD) {
    setNodes(editor, { type: ELEMENT_TD } as Partial<Node>, {
      at: path,
    });
    return true;
  }

  let childIndex = -1;
  for (const el of node.children || []) {
    childIndex += 1;
    if (!isText(el)) {
      unwrapNodes(editor, { at: [...path, childIndex] });
      return true;
    }
  }

  return false;
};

const normalizeTableDataRow = (
  editor: TEditor<Value>,
  [, path]: TNodeEntry<TableRowElement>
): boolean => {
  for (const [cell, cellPath] of getNodeChildren(editor, path)) {
    if (normalizeTableDataCell(editor, [cell as BaseElement, cellPath])) {
      return true;
    }
  }
  return false;
};

const normalizeTableDataRows = (
  editor: TEditor<Value>,
  [, path]: TNodeEntry<Element>
): boolean => {
  for (const [row, rowPath] of Array.from(getNodeChildren(editor, path)).slice(
    2
  )) {
    if ((row as BaseElement).type !== ELEMENT_TR) {
      setNodes(editor, { type: ELEMENT_TR } as Partial<Node>, {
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
  editor: TEditor<Value>,
  [, path]: TNodeEntry<Element>
): boolean => {
  let rowIndex = -1;
  let columnCount = -1;
  for (const [row, rowPath] of Array.from(getNodeChildren(editor, path)).slice(
    1
  )) {
    rowIndex += 1;
    if (!isElement(row)) {
      return false;
    }
    const rowChildCount = row.children?.length;
    if (rowIndex === 0 && columnCount < 0) {
      columnCount = rowChildCount;
    } else if (columnCount >= 0) {
      if (rowChildCount > columnCount) {
        const deleteAt = [...rowPath, columnCount];
        deleteText(editor, { at: deleteAt });
        return true;
      }
      if (rowChildCount < columnCount) {
        const insertAt = [...rowPath, rowChildCount];
        insertNodes(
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
  editor: TEditor<Value>,
  [, path]: TNodeEntry<Element>
): boolean => {
  // at least two rows of data
  for (const rowIndex of [2]) {
    const firstDataRowPath = [...path, rowIndex];
    if (!hasNode(editor, firstDataRowPath)) {
      insertNodes(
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
  }
  return false;
};

export const normalizeTable = (
  editor: TEditor<Value>,
  entry: TNodeEntry<TableElement>
): boolean => {
  return (
    normalizeTableStructure(editor, entry) ||
    normalizeTableCaption(editor, entry) ||
    normalizeTableHeaderRow(editor, entry) ||
    normalizeTableDataRows(editor, entry) ||
    normalizeTableRowColumnCount(editor, entry) ||
    normalizeTableRowCount(editor, entry)
  );
};
