import { Computer, getExprRef } from '@decipad/computer';
import {
  ELEMENT_CODE_LINE,
  ELEMENT_PARAGRAPH,
  ELEMENT_SMART_REF,
  ELEMENT_TABLE_COLUMN_FORMULA,
  MARK_MAGICNUMBER,
  MyEditor,
  MyElement,
  RichText,
  SmartRefElement,
} from '@decipad/editor-types';
import {
  selectEventRange,
  DRAG_SMART_REF,
  DRAG_BLOCK_ID_CONTENT_TYPE,
} from '@decipad/editor-utils';
import {
  focusEditor,
  getBlockAbove,
  isEditorFocused,
  insertNodes,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import React from 'react';

export const onDropSmartRef =
  (computer: Computer) => (editor: MyEditor) => (event: React.DragEvent) => {
    if (editor.dragging === DRAG_SMART_REF) {
      // eslint-disable-next-line no-param-reassign
      editor.dragging = null;

      event.preventDefault();
      event.stopPropagation();

      selectEventRange(editor)(event);

      const blockId = event.dataTransfer.getData(DRAG_BLOCK_ID_CONTENT_TYPE);
      if (!blockId) {
        return;
      }

      const blockAbove = getBlockAbove(editor) ?? [];
      const [block] = blockAbove;
      if (!block) {
        return;
      }

      const result = computer.getBlockIdResult$.get(blockId);
      if (!result) {
        return;
      }

      insertSmartRef(editor, (block as MyElement).type, blockId);

      // When dragging from another source into the editor, it's possible
      // that the current editor does not have focus.
      if (!isEditorFocused(editor)) {
        focusEditor(editor);
      }
    }
  };

export function insertSmartRef(
  editor: MyEditor,
  blockType: MyElement['type'],
  blockId: string
) {
  switch (blockType) {
    case ELEMENT_CODE_LINE:
    case ELEMENT_TABLE_COLUMN_FORMULA: {
      const smartRef: SmartRefElement = {
        id: nanoid(),
        type: ELEMENT_SMART_REF,
        blockId,
        children: [{ text: '' }],
      };

      insertNodes(editor, [smartRef, { text: '' }]);
      break;
    }

    case ELEMENT_PARAGRAPH: {
      const magicNum: RichText = {
        text: getExprRef(blockId),
        [MARK_MAGICNUMBER]: true,
      };

      insertNodes(editor, [magicNum]);
      break;
    }
  }
}
