import { useTPlateEditorRef } from '@decipad/editor-types';
import {
  allowsTextStyling,
  getPathContainingSelection,
} from '@decipad/editor-utils';
import {
  flip,
  offset,
  useFloatingToolbar,
  useFloatingToolbarState,
} from '@udecode/plate-floating';

export const useEditorTooltip = () => {
  const editor = useTPlateEditorRef();

  const floatingToolbarState = useFloatingToolbarState({
    floatingOptions: {
      placement: 'top',
      middleware: [
        offset(12),
        flip({
          padding: 12,
          fallbackPlacements: [
            'top-start',
            'top-end',
            'bottom-start',
            'bottom-end',
          ],
        }),
      ],
    },
  });

  const floatingToolbar = useFloatingToolbar(floatingToolbarState);

  if (editor) {
    if (!allowsTextStyling(editor, getPathContainingSelection(editor))) {
      floatingToolbar.hidden = true;
    }
  }
  return floatingToolbar;
};
