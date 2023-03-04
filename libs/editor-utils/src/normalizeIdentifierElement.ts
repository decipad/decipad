import { identifierRegExpGlobal } from '@decipad/computer';
import { getNodeString, TNodeEntry } from '@udecode/plate';
import { MyEditor } from '@decipad/editor-types';
import { createInsertText } from '@decipad/editor-ops';

export const normalizeIdentifierElement = (
  editor: MyEditor,
  [node, path]: TNodeEntry
): boolean => {
  const text = getNodeString(node);
  const replacement =
    text.match(new RegExp(identifierRegExpGlobal))?.join('') || '';
  if (replacement !== text) {
    const insertText = createInsertText('normalizeIdentifierElement');
    insertText(editor, replacement, { at: path });
    return true;
  }
  return false;
};
