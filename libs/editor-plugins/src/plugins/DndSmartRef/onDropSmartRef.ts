import { Computer, getExprRef } from '@decipad/computer';
import {
  ELEMENT_CODE_LINE,
  ELEMENT_PARAGRAPH,
  ELEMENT_SMART_REF,
  ELEMENT_TABLE_COLUMN_FORMULA,
  MARK_MAGICNUMBER,
  MyEditor,
  RichText,
  SmartRefElement,
} from '@decipad/editor-types';
import {
  selectEventRange,
  DRAG_SMART_REF,
  DRAG_BLOCK_ID_CONTENT_TYPE,
} from '@decipad/editor-utils';
import { focusEditor, getBlockAbove, isEditorFocused } from '@udecode/plate';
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
      if (!blockId) return;

      const blockAbove = getBlockAbove(editor) ?? [];
      const [block] = blockAbove;
      if (!block) return;

      const result = computer.getBlockIdResult$.get(blockId);
      // TODO if result doesn't exist, drop a clone instead of a smartref
      if (!result) return;

      switch (block.type) {
        case ELEMENT_CODE_LINE:
        case ELEMENT_TABLE_COLUMN_FORMULA: {
          const elm: SmartRefElement = {
            type: ELEMENT_SMART_REF,
            id: nanoid(),
            blockId,
            children: [{ text: getExprRef(blockId) }],
          };

          editor.insertNode(elm);
          break;
        }

        case ELEMENT_PARAGRAPH: {
          const elm: RichText = {
            text: getExprRef(blockId),
            [MARK_MAGICNUMBER]: true,
          };

          editor.insertNode(elm);
          break;
        }
      }

      // When dragging from another source into the editor, it's possible
      // that the current editor does not have focus.
      if (!isEditorFocused(editor)) {
        focusEditor(editor);
      }
    }
  };
