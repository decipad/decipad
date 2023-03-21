import { nanoid } from 'nanoid';
import { H1Element, MyEditor, ParagraphElement } from '@decipad/editor-types';
import {
  ELEMENT_H1,
  ELEMENT_PARAGRAPH,
  insertNodes,
  withoutNormalizing,
} from '@udecode/plate';
import { isFlagEnabled } from '@decipad/feature-flags';
import InitialNotebook from '../initial-notebook';

export function ensureInitialDocument(editor: MyEditor): void {
  const { children, withoutCapturingUndo } = editor;
  if (children.length > 1) {
    return;
  }
  if (children.length === 0) {
    withoutNormalizing(editor, () => {
      if (withoutCapturingUndo) {
        withoutCapturingUndo(() => {
          if (isFlagEnabled('NEW_NEW_NOTEBOOK')) {
            createPopulatedNotebook(editor);
          } else {
            createDefaultNotebook(editor);
          }
        });
        return;
      }
      if (isFlagEnabled('NEW_NEW_NOTEBOOK')) {
        createPopulatedNotebook(editor);
      } else {
        createDefaultNotebook(editor);
      }
    });
  }
}

function createDefaultNotebook(editor: MyEditor) {
  insertNodes<H1Element>(
    editor,
    {
      type: ELEMENT_H1,
      children: [{ text: 'My notebook title' }],
      id: nanoid(),
    },
    { at: [0] }
  );
  insertNodes<ParagraphElement>(
    editor,
    {
      type: ELEMENT_PARAGRAPH,
      children: [{ text: '' }],
      id: nanoid(),
    },
    { at: [1] }
  );
}

function createPopulatedNotebook(editor: MyEditor) {
  insertNodes(editor, InitialNotebook as any, { at: [0] });
}
