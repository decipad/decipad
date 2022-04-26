import { molecules } from '@decipad/ui';
import { PlateComponent, ELEMENT_CAPTION } from '@decipad/editor-types';
import { Node } from 'slate';
import { useEditorState } from '@udecode/plate';
import { useElementMutatorCallback } from '@decipad/editor-utils';
import { AvailableIcon } from 'libs/ui/src/icons/icons';
import { AvailableColor } from 'libs/ui/src/primitives';

export const Caption: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_CAPTION) {
    throw new Error(`Caption is meant to render caption elements`);
  }

  const editor = useEditorState();

  const setIcon = useElementMutatorCallback(editor, element, 'icon');
  const setColor = useElementMutatorCallback(editor, element, 'color');

  return (
    <div {...attributes}>
      <molecules.Caption
        initialIcon={element.icon as AvailableIcon}
        onChangeIcon={setIcon}
        onChangeColor={setColor}
        initialColor={element.color as AvailableColor}
        empty={Node.string(element).length === 0}
      >
        {children}
      </molecules.Caption>
    </div>
  );
};
