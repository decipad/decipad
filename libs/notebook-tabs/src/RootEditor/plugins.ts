import { BaseEditor, Editor, Element } from 'slate';
import {
  ELEMENT_PARAGRAPH,
  ELEMENT_TAB,
  ELEMENT_TITLE,
  MyNodeEntry,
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

  if (editor.children.length === 1) {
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

const removeOtherNodes: CurriedNormalizePlugin = (editor) => (entry) => {
  const [node, path] = entry;

  if (Editor.isEditor(node)) return false;
  if (!Element.isElement(node)) return false;

  if (node.type === ELEMENT_TITLE || node.type === ELEMENT_TAB) return false;

  editor.apply({
    type: 'remove_node',
    node,
    path,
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
  removeOtherNodes(editor),
  ensureParagraphInTab(editor),
];
