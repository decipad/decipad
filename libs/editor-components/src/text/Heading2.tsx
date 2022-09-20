import { PlateComponent } from '@decipad/editor-types';
import { atoms } from '@decipad/ui';
import { DraggableBlock } from '../block-management';

export const Heading2: PlateComponent = ({ attributes, children, element }) => {
  if (!element) {
    throw new Error('Heading2 is not a leaf');
  }

  return (
    <DraggableBlock blockKind="heading2" element={element} {...attributes}>
      <atoms.Heading2 Heading="h3">{children}</atoms.Heading2>
    </DraggableBlock>
  );
};
