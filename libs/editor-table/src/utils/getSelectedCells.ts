import { MyEditor } from '@decipad/editor-types';
import { getTableGridAbove } from '@udecode/plate-table';

export const getSelectedCells = (editor: MyEditor) =>
  getTableGridAbove(editor, { format: 'cell' });
