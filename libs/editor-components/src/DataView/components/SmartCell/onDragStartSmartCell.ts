import type { Result } from '@decipad/language-interfaces';
import {
  type MyEditor,
  DRAG_EXPRESSION,
  DRAG_EXPRESSION_CONTENT_TYPE,
  DRAG_VARIABLE_NAME_CONTENT_TYPE,
} from '@decipad/editor-types';
import type { DragEvent } from 'react';
import { dndPreviewActions } from '@decipad/react-contexts';
import { formatResult } from '@decipad/format';

export const onDragStartSmartCell =
  (editor: MyEditor) =>
  ({
    expression,
    result,
    aggregationVariableName,
  }: {
    expression: string;
    result: Result.Result;
    aggregationVariableName: string | undefined;
  }) =>
  (e: DragEvent) => {
    // eslint-disable-next-line no-param-reassign
    editor.dragging = DRAG_EXPRESSION;

    // This is needed to make it draggable.
    e.dataTransfer.setData('text', '');
    e.dataTransfer.setData(DRAG_EXPRESSION_CONTENT_TYPE, expression);
    if (aggregationVariableName) {
      e.dataTransfer.setData(
        DRAG_VARIABLE_NAME_CONTENT_TYPE,
        aggregationVariableName
      );
    }

    if (editor.previewRef?.current) {
      dndPreviewActions.previewText(
        formatResult('en-US', result.value, result.type)
      );

      e.dataTransfer.setDragImage(editor.previewRef.current, 0, 0);
    }
  };
