import { MyEditor } from '@decipad/editor-types';
import { AST } from '@decipad/computer';
import { DragEvent } from 'react';
import { setSlateFragment } from './setSlateFragment';

export const DRAG_EXPRESSION = 'DRAG_EXPRESSION';

export const onDragExpression =
  (editor: MyEditor, expression: AST.Expression) => (e: DragEvent) => {
    // eslint-disable-next-line no-param-reassign
    editor.dragging = DRAG_EXPRESSION;
    setSlateFragment(e.dataTransfer, [expression]);
    editor.setFragmentData(e.dataTransfer, 'drag');
  };
