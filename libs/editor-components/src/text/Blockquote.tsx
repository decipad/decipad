import { PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { atoms } from '@decipad/ui';
import { DraggableBlock } from '../block-management';

export const Blockquote: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, 'blockquote');

  return (
    <DraggableBlock blockKind="blockquote" element={element} {...attributes}>
      <atoms.Blockquote>{children}</atoms.Blockquote>
    </DraggableBlock>
  );
};
