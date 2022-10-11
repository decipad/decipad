import {
  ELEMENT_CALLOUT,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  useElementMutatorCallback,
  useElementRef,
} from '@decipad/editor-utils';
import { Callout as UICallout } from '@decipad/ui';
import { AvailableSwatchColor, UserIconKey } from 'libs/ui/src/utils';
import { DraggableBlock } from '../block-management';

export const Callout: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_CALLOUT);
  const elementRef = useElementRef(element);

  const editor = useTEditorRef();

  const saveIcon = useElementMutatorCallback(editor, elementRef, 'icon');
  const saveColor = useElementMutatorCallback(editor, elementRef, 'color');

  return (
    <DraggableBlock blockKind="callout" element={element} {...attributes}>
      <UICallout
        icon={element.icon as UserIconKey}
        color={element.color as AvailableSwatchColor}
        saveIcon={saveIcon}
        saveColor={saveColor}
      >
        {children}
      </UICallout>
    </DraggableBlock>
  );
};
