import { atoms } from '@decipad/ui';
import { DraggableBlock } from '../../components';
import { PlateComponent } from '../../types';

export const Heading1: PlateComponent = ({ attributes, children, element }) => {
  if (!element) {
    throw new Error('Heading1 is not a leaf');
  }

  return (
    <div {...attributes}>
      <DraggableBlock blockKind="heading1" element={element}>
        <atoms.Heading1 Heading="h2">{children}</atoms.Heading1>
      </DraggableBlock>
    </div>
  );
};
