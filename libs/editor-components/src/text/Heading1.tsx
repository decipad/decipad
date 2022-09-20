import { PlateComponent } from '@decipad/editor-types';
import { atoms } from '@decipad/ui';
import { DraggableBlock } from '../block-management';

export const Heading1: PlateComponent = ({ attributes, children, element }) => {
  if (!element) {
    throw new Error('Heading1 is not a leaf');
  }

  return (
    <DraggableBlock blockKind="heading1" element={element} {...attributes}>
      <atoms.Heading1 Heading="h2">{children}</atoms.Heading1>
    </DraggableBlock>
  );
};
