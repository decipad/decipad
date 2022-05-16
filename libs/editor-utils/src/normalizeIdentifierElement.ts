import { identifierRegExpGlobal } from '@decipad/computer';
import { getNodeString, insertText } from '@udecode/plate';
import { MyEditor, MyElementEntry } from '@decipad/editor-types';

export const normalizeIdentifierElement = (
  editor: MyEditor,
  [element, path]: MyElementEntry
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
