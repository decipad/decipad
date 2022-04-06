import { useComputer } from '@decipad/react-contexts';
import { organisms } from '@decipad/ui';
import { useSelected, useFocused } from 'slate-react';
import { useEditorState } from '@udecode/plate';
import { findWordStart } from '../utils/autoComplete';

type AutoCompleteMenuProps = {
  readonly lineId: string;
};
export const AutoCompleteMenu: React.FC<AutoCompleteMenuProps> = ({
  lineId,
}) => {
  const computer = useComputer();
  const selected = useSelected();
  const focused = useFocused();

  const editor = useEditorState();
  const menuAnchor = document.getElementById('auto-complete-menu-anchor');

  if (editor.selection && menuAnchor) {
    const identifiers = computer
      .getNamesDefinedBefore([lineId, 0], false)
      .filter((n) => n.kind === 'variable')
      .map((n) => ({ kind: 'variable' as const, identifier: n.name }));

    const { word } = findWordStart(editor, editor.selection.focus);

    const showAutoComplete = selected && focused && word;

    if (showAutoComplete && editor.selection && menuAnchor) {
      return (
        <organisms.AutoCompleteMenu
          search={word}
          identifiers={identifiers}
          anchor={menuAnchor}
          onExecuteItem={(item) => {
            editor.deleteBackward('word');
            editor.insertText(item.identifier);
            editor.insertText(' ');
          }}
        />
      );
    }
  }

  return <div></div>;
};
