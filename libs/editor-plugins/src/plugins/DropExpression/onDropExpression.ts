import {
  ELEMENT_CODE_LINE,
  ELEMENT_PARAGRAPH,
  MARK_MAGICNUMBER,
  MyEditor,
  MyText,
} from '@decipad/editor-types';
import {
  getSlateFragment,
  selectEventRange,
  DRAG_EXPRESSION,
} from '@decipad/editor-utils';
import { AST, prettyPrintAST } from '@decipad/computer';
import {
  findNode,
  focusEditor,
  getBlockAbove,
  isEditorFocused,
  isElement,
  isText,
} from '@udecode/plate';
import { DragEvent } from 'react';

export const onDropExpression =
  (editor: MyEditor) =>
  (event: DragEvent<Element>): void => {
    if (editor.dragging === DRAG_EXPRESSION) {
      // eslint-disable-next-line no-param-reassign
      editor.dragging = null;

      event.preventDefault();
      event.stopPropagation();

      const expressions = getSlateFragment(event.dataTransfer) as unknown as
        | AST.Expression[]
        | undefined;
      if (!expressions) return;

      // find drop target
      selectEventRange(editor)(event);
      if (!editor.selection) {
        return;
      }
      const targetEntry = findNode(editor, { at: editor.selection.focus.path });
      if (!targetEntry) {
        return;
      }
      const [target] = targetEntry;
      if (!isText(target)) {
        return;
      }
      const parentTarget = getBlockAbove(editor);
      if (!isElement(parentTarget)) {
        return;
      }

      const filteredFragment: MyText[] = [];

      expressions.forEach((expression) => {
        const code = prettyPrintAST(expression);
        if (parentTarget.type === ELEMENT_CODE_LINE) {
          filteredFragment.push({
            text: code,
          });
        } else if (parentTarget.type === ELEMENT_PARAGRAPH) {
          filteredFragment.push({
            text: `=${code}`,
            [MARK_MAGICNUMBER]: true,
          });
        }
      });

      editor.insertFragment(filteredFragment);

      // When dragging from another source into the editor, it's possible
      // that the current editor does not have focus.
      if (!isEditorFocused(editor)) {
        focusEditor(editor);
      }
    }
  };
