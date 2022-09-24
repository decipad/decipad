import { Computer, getExprRef } from '@decipad/computer';
import {
  ELEMENT_SMART_REF,
  MyEditor,
  SmartRefElement,
} from '@decipad/editor-types';
import { insertNodes, insertText } from '@udecode/plate';
import { nanoid } from 'nanoid';

export const insertSmartRefOrText = (
  editor: MyEditor,
  computer: Computer,
  identifier: string
) => {
  const blockId = computer.getVarBlockId(identifier);
  if (blockId) {
    const smartRef: SmartRefElement = {
      id: nanoid(),
      type: ELEMENT_SMART_REF,
      blockId,
      children: [{ text: getExprRef(blockId) }],
    };
    insertNodes(editor, smartRef);
  } else {
    insertText(editor, identifier);
  }
};
