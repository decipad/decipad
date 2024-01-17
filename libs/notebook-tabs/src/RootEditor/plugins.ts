import { BaseEditor, Editor, Element } from 'slate';
import {
  ELEMENT_H1,
  ELEMENT_PARAGRAPH,
  ELEMENT_TAB,
  ELEMENT_TITLE,
  MyNodeEntry,
  TabElement,
} from '@decipad/editor-types';

type NormalizePlugin = (entry: MyNodeEntry) => boolean;
type CurriedNormalizePlugin = (editor: BaseEditor) => NormalizePlugin;

const ensureStructurePlugin: CurriedNormalizePlugin = (editor) => (entry) => {
  const [node] = entry;
  if (!Editor.isEditor(node)) return false;

  const firstChild = editor.children[0] as any;

  if (editor.children.length === 0 || firstChild.type !== ELEMENT_TITLE) {
    editor.apply({
      type: 'insert_node',
      path: [0],
      node: {
        type: ELEMENT_TITLE,
        children: [{ text: 'Welcome to Decipad!' }],
      } as any,
    });
    return true;
  }

  const secondChild = editor.children[1] as any;

  if (editor.children.length === 1 || secondChild.type !== ELEMENT_TAB) {
    editor.apply({
      type: 'insert_node',
      path: [1],
      node: {
        type: ELEMENT_TAB,
        children: [],
      } as any,
    });
    return true;
  }

  return false;
};

const migrateOlderNodes: CurriedNormalizePlugin = (editor) => (entry) => {
  const [node, path] = entry;

  if (Editor.isEditor(node)) return false;
  if (!Element.isElement(node)) return false;

  if (node.type === ELEMENT_TITLE || node.type === ELEMENT_TAB) return false;

  if (node.type === ELEMENT_H1) {
    editor.apply({
      type: 'move_node',
      path,
      newPath: [0],
    });
    return true;
  }

  const firstChild = editor.children[1] as any;
  if (firstChild.type !== ELEMENT_TAB) return false;

  const firstTab = editor.children[1] as TabElement;

  editor.apply({
    type: 'move_node',
    path,
    newPath: [1, firstTab.children.length],
  });

  return true;
};

const ensureParagraphInTab: CurriedNormalizePlugin = (editor) => (entry) => {
  const [node, path] = entry;
  if (!Element.isElement(node)) return false;

  if (node.type !== ELEMENT_TAB) return false;

  if (node.children.length === 0) {
    editor.apply({
      type: 'insert_node',
      path: [...path, 0],
      node: {
        type: ELEMENT_PARAGRAPH,
        children: [{ text: '' }],
      } as any,
    });
    return true;
  }

  return false;
};

export const normalizers = (editor: BaseEditor): Array<NormalizePlugin> => [
  ensureStructurePlugin(editor),
  migrateOlderNodes(editor),
  ensureParagraphInTab(editor),
];
