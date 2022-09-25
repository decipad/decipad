import { Computer, getExprRef } from '@decipad/computer';
import {
  ELEMENT_SMART_REF,
  ELEMENT_CODE_LINE,
  MyEditor,
  SmartRefElement,
} from '@decipad/editor-types';
import {
  findNode,
  getChildren,
  insertNodes,
  insertText,
  isText,
  withoutNormalizing,
} from '@udecode/plate';
import { nanoid } from 'nanoid';

export const insertSmartRefOrText = (
  editor: MyEditor,
  computer: Computer,
  identifier: string
) => {
  const isColumn = identifier.includes('.');
  const blockId = computer.getVarBlockId(identifier);
  if (!isColumn && blockId) {
    const smartRef: SmartRefElement = {
      id: nanoid(),
      type: ELEMENT_SMART_REF,
      blockId,
      children: [{ text: getExprRef(blockId) }],
    };
    withoutNormalizing(editor, () => {
      const codeLineEntry =
        editor.selection &&
        findNode(editor, {
          at: editor.selection,
          match: { type: ELEMENT_CODE_LINE },
        });
      if (codeLineEntry) {
        const [firstChild] = getChildren(codeLineEntry);
        if (firstChild && !isText(firstChild)) {
          // a void element cannot be the first child
          insertNodes(editor, { text: '' }, { at: [...codeLineEntry[1], 0] });
        }
      }
      insertNodes(editor, smartRef);
    });
  } else {
    insertText(editor, identifier);
  }
};
