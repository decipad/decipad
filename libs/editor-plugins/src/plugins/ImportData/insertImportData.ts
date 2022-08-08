import {
  ELEMENT_IMPORT,
  ImportElement,
  ImportElementSource,
} from '@decipad/editor-types';
import { requireBlockParentPath } from '@decipad/editor-utils';
import { insertNodes, isCollapsed, PlateEditor } from '@udecode/plate';
import { nanoid } from 'nanoid';

export const insertImportData = (
  editor: PlateEditor,
  source: ImportElementSource,
  url: string
) => {
  const fetchEl: ImportElement = {
    id: nanoid(),
    type: ELEMENT_IMPORT,
    url,
    source,
    children: [{ text: '' }],
  };
  const { selection } = editor;
  if (isCollapsed(selection) && selection?.anchor) {
    insertNodes(editor, fetchEl, {
      at: requireBlockParentPath(editor, selection.anchor.path),
    });
  }
};
