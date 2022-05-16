import {
  allowsTextStyling,
  getPathContainingSelection,
} from '@decipad/editor-utils';
import { TEditor, Value } from '@udecode/plate';

export const doesSelectionAllowTextStyling = (
  editor: TEditor<Value>
): boolean => allowsTextStyling(editor, getPathContainingSelection(editor));
