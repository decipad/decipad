import { Transforms, Editor, Element, Path, Node, BaseEditor } from 'slate';

import { PlatePlugin } from '@udecode/plate';
import { nanoid } from 'nanoid';
import {
  rowToStringType,
  isColumnNamesTr,
  isDataTr,
  isInteractiveTable,
  isTitleTr,
  InteractiveTable,
  AnyRow,
  isAnyRow,
} from '../../utils/tableTypes';

const getTD = (type: 'title' | 'columnNames' | 'data') => {
  let meta;

  if (type === 'title') {
    meta = {
      type: 'th',
      attributes: { title: true },
    };
  } else if (type === 'columnNames') {
    meta = { type: 'th' };
  } else {
    meta = { type: 'td' };
  }

  return {
    id: nanoid(),
    ...meta,
    children: [{ text: '' }],
  };
};

const getTR = (type: 'title' | 'columnNames' | 'data', length: number) => {
  let attributes = {};
  if (type === 'title') attributes = { isTitle: true };
  if (type === 'columnNames') attributes = { isColumnNames: true };

  return {
    id: nanoid(),
    type: 'tr',
    attributes,
    children: Array.from({ length }, () => getTD(type)),
  };
};

const getTableWidth = (table: InteractiveTable) => {
  return Math.max(...table.children.map((tr) => tr.children?.length ?? 0)) || 1;
};

// Normalize a deci table to have the correct number of columns
export const createDeciTablePlugin = (): PlatePlugin => ({
  withOverrides: (editor) => {
    const { normalizeNode } = editor;

    // eslint-disable-next-line no-param-reassign
    editor.normalizeNode = (entry) => {
      const [node, path] = entry;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if (isInteractiveTable(node)) {
        const changedAnything = normalizeTable(editor, node, path);
        if (changedAnything) return;
      }

      const [tableAbove] =
        Editor.above(editor, { match: isInteractiveTable, at: path }) ?? [];
      if (tableAbove) {
        if (isAnyRow(node)) {
          const changedAnything = normalizeTr(editor, tableAbove, node, path);
          if (changedAnything) return;
        }

        const [trAbove] = Editor.parent(editor, path);
        if (Element.isElement(trAbove) && isAnyRow(trAbove)) {
          const changedAnything = normalizeTd(editor, trAbove, node, path);
          if (changedAnything) return;
        }
      }

      normalizeNode(entry);
    };

    return editor;
  },
});

function normalizeTable<E extends BaseEditor>(
  editor: E,
  node: InteractiveTable,
  path: Path
) {
  const title = node.children.find(isTitleTr);
  if (!title) {
    Transforms.insertNodes(editor, getTR('title', 1), {
      at: [...path, 0],
      hanging: true,
    });

    return true;
  }

  const columnNames = node.children.find(isColumnNamesTr);
  if (!columnNames) {
    Transforms.insertNodes(
      editor,
      [getTR('columnNames', getTableWidth(node))],
      {
        at: [...path, 1],
        hanging: true,
      }
    );

    return true;
  }

  const data = node.children.find(isDataTr);
  if (!data) {
    Transforms.insertNodes(editor, [getTR('data', getTableWidth(node))], {
      at: [...path, 2],
      hanging: true,
    });

    return true;
  }

  return false;
}

function normalizeTr<E extends BaseEditor>(
  editor: E,
  tableAbove: InteractiveTable,
  node: AnyRow,
  path: Path
) {
  if (isDataTr(node) || isColumnNamesTr(node)) {
    // A cell was deleted for some reason
    if (node.children.length < getTableWidth(tableAbove)) {
      Transforms.insertNodes(editor, [getTD(rowToStringType(node))], {
        at: Editor.end(editor, path),
        hanging: true,
      });

      return true;
    }
  } else if (isTitleTr(node)) {
    if (node.children.length > 1) {
      Transforms.mergeNodes(editor, {
        at: path.concat(node.children.length - 1),
      });

      return true;
    }
  }

  return false;
}

function normalizeTd<E extends BaseEditor>(
  editor: E,
  trAbove: AnyRow,
  node: Node,
  path: Path
) {
  if ('text' in node) {
    const newTd = getTD(rowToStringType(trAbove));

    newTd.children = [node];
    Transforms.removeNodes(editor, { at: path });
    Transforms.insertNodes(editor, newTd, { at: path });
    return true;
  }

  return false;
}
