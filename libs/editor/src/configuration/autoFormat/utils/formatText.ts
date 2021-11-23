import { PlateEditor } from '@udecode/plate';
import { format } from './format';

export const formatText = (editor: PlateEditor, text: string): void => {
  format(editor, () => editor.insertText(text));
};
