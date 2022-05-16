import { ElementEntry } from 'slate';
import { identifierRegExpGlobal } from '@decipad/computer';
import { getNodeString, insertText, TEditor, Value } from '@udecode/plate';

export const normalizeIdentifierElement = (
  editor: TEditor<Value>,
  [element, path]: ElementEntry
): boolean => {
  const leaf = element.children[0];
  const text = getNodeString(leaf);
  const replacement =
    text.match(new RegExp(identifierRegExpGlobal))?.join('') || '';
  if (replacement !== text) {
    insertText(editor, replacement, { at: [...path, 0] });
    return true;
  }
  return false;
};
