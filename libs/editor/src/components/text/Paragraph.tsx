import { atoms } from '@decipad/ui';
import {
  PlatePluginComponent,
  useEditorState,
  isSelectionExpanded,
} from '@udecode/plate';
import { Editor } from 'slate';
import { useSelected } from 'slate-react';

export const Paragraph: PlatePluginComponent = (props) => {
  const editor = useEditorState();
  const selected = useSelected();

  return (
    <atoms.Paragraph
      placeholder={
        Editor.isEmpty(editor, props) &&
        selected &&
        !isSelectionExpanded(editor)
          ? 'Type “/” for commands or write text'
          : undefined
      }
    >
      {props.children}
    </atoms.Paragraph>
  );
};
