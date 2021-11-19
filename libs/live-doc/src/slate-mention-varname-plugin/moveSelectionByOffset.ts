import { KeyboardEvent } from 'react';
import { PlateEditor, HandlerReturnType } from '@udecode/plate-core';

import { Range, Transforms } from 'slate';

export const moveSelectionByOffset =
  (
    editor: PlateEditor,
    { query = () => true }: { query: (e: PlateEditor) => boolean }
  ) =>
  (event: KeyboardEvent): HandlerReturnType => {
    const { selection } = editor;
    if (!selection || Range.isExpanded(selection) || !query(editor)) {
      return false;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      Transforms.move(editor, { unit: 'offset', reverse: true });
      return true;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      Transforms.move(editor, { unit: 'offset' });
      return true;
    }
  };
