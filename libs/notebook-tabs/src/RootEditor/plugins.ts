import { BaseEditor, Editor, Element } from 'slate';
import { NormalizePlugin } from './normalizeNode';
import {
  ELEMENT_PARAGRAPH,
  ELEMENT_TAB,
  ELEMENT_TITLE,
} from '@decipad/editor-types';

type CurriedNormalizePlugin = (editor: BaseEditor) => NormalizePlugin;

const ensureStructurePlugin: CurriedNormalizePlugin = (editor) => (entry) => {
  const [node] = entry;
  if (!Editor.isEditor(node)) return false;

  if (editor.children.length === 0) {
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

  const firstChild = editor.children[0] as any;

  if (firstChild.type !== ELEMENT_TITLE) {
    editor.apply({
      type: 'remove_node',
      path: [0],
      node: firstChild,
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

  const secondChild = editor.children[1] as any;

  if (secondChild.type !== 'tab') {
    editor.apply({
      type: 'remove_node',
      path: [1],
      node: secondChild,
    });
    return true;
  }

  if (editor.children.length > 2) {
    editor.apply({
      type: 'remove_node',
      path: [2],
      node: editor.children[2],
    });
    return true;
  }

  return false;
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
  ensureParagraphInTab(editor),
];
