import { ELEMENT_CODE_LINE, MyEditor } from '@decipad/editor-types';
import {
  getAboveNode,
  isElement,
  someNode,
  TNodeEntry,
  TOperation,
} from '@udecode/plate';
import { normalizeCodeLineSpace } from './normalizeCodeLineSpace';

export const applyCodeLineSelection = (editor: MyEditor, op: TOperation) => {
  if (op.type !== 'set_selection' || !op.properties) return;

  let entry: TNodeEntry | undefined;

  try {
    entry = getAboveNode(editor, {
      at: op.properties as any,
      match: (n) => isElement(n) && n.type === ELEMENT_CODE_LINE,
    });
  } catch (err) {
    return;
  }

  // selection was not in code line
  if (!entry) return;

  let insideCodeLine: boolean;

  try {
    insideCodeLine = someNode(editor, {
      at: op.newProperties as any,
      match: (n) => isElement(n) && n.type === ELEMENT_CODE_LINE,
    });
  } catch (err) {
    return;
  }

  // we're still in code line
  if (insideCodeLine) return;

  // selection is set from inside to outside code line -> normalize
  normalizeCodeLineSpace(editor, entry);
};
