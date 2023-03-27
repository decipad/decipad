import { identifierRegExpGlobal } from '@decipad/computer';
import {
  getNodeString,
  insertText,
  isCollapsed,
  TNodeEntry,
} from '@udecode/plate';
import { MyEditor } from '@decipad/editor-types';
import { Path } from 'slate';

export const normalizeIdentifierElement = (
  editor: MyEditor,
  [node, path]: TNodeEntry,
  getUniqueName?: () => string
): boolean => {
  const text = getNodeString(node);
  const { selection } = editor;

  const replacement =
    text.match(new RegExp(identifierRegExpGlobal))?.join('') || '';
  if (replacement !== text) {
    insertText(editor, replacement, { at: path });
    return true;
  }

  if (
    getUniqueName &&
    text.length === 0 &&
    isCollapsed(selection) &&
    !Path.isCommon(selection?.anchor.path || [], path)
  ) {
    insertText(editor, getUniqueName(), { at: path });
    return true;
  }
  return false;
};
