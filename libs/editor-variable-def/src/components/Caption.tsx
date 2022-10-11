import { Caption as UICaption } from '@decipad/ui';
import {
  ELEMENT_CAPTION,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { getNodeString } from '@udecode/plate';
import {
  useElementMutatorCallback,
  useElementRef,
} from '@decipad/editor-utils';
import { AvailableSwatchColor, UserIconKey } from 'libs/ui/src/utils';
import { useIsEditorReadOnly } from '@decipad/react-contexts';

export const Caption: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_CAPTION) {
    throw new Error(`Caption is meant to render caption elements`);
  }

  const editor = useTEditorRef();
  const elementRef = useElementRef(element);

  const setIcon = useElementMutatorCallback(editor, elementRef, 'icon');
  const setColor = useElementMutatorCallback(editor, elementRef, 'color');

  // Captions are not editable in read mode.
  const isEditable = !useIsEditorReadOnly();

  return (
    <div
      {...attributes}
      contentEditable={isEditable}
      suppressContentEditableWarning
    >
      <UICaption
        color={element.color as AvailableSwatchColor}
        onChangeIcon={setIcon}
        onChangeColor={setColor}
        icon={element.icon as UserIconKey}
        empty={getNodeString(element).length === 0}
      >
        {children}
      </UICaption>
    </div>
  );
};
