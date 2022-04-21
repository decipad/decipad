import { molecules } from '@decipad/ui';
import { PlateComponent, ELEMENT_CAPTION } from '@decipad/editor-types';
import { Node } from 'slate';
import { useElementMutatorCallback } from '@decipad/slate-react-utils';
import { useEditorState } from '@udecode/plate';

export const Caption: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_CAPTION) {
    throw new Error(`Caption is meant to render caption elements`);
  }

  const editor = useEditorState();

  const setIcon = useElementMutatorCallback(editor, element, 'icon');
  const setIconColor = useElementMutatorCallback(editor, element, 'iconColor');

  return (
    <div {...attributes}>
      <molecules.Caption
        icon={element.icon}
        setIcon={setIcon}
        setIconColor={setIconColor}
        iconColor={element.iconColor}
        empty={Node.string(element).length === 0}
      >
        {children}
      </molecules.Caption>
    </div>
  );
};
