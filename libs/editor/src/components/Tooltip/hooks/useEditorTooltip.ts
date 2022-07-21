import { useTPlateEditorRef } from '@decipad/editor-types';
import {
  allowsTextStyling,
  getPathContainingSelection,
  useSelection,
} from '@decipad/editor-utils';
import { getEditorString, useFloatingToolbar } from '@udecode/plate';

export const useEditorTooltip = () => {
  const editor = useTPlateEditorRef();
  const selection = useSelection();
  const floatingToolbar = useFloatingToolbar();

  if (editor) {
    if (!allowsTextStyling(editor, getPathContainingSelection(editor))) {
      floatingToolbar.open = false;
    }
  }
  console.log(floatingToolbar);
  return floatingToolbar;
};
