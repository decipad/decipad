import { Editor } from 'slate';
import { utils } from '@decipad/editor-bits';

export const doesSelectionAllowTextStyling = (editor: Editor): boolean =>
  utils.allowsTextStyling(editor, utils.getPathContainingSelection(editor));
