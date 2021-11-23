import { PlateEditor, toggleList } from '@udecode/plate';
import { format } from './format';

export const formatList = (editor: PlateEditor, elementType: string): void => {
  format(editor, () =>
    toggleList(editor, {
      type: elementType,
    })
  );
};
