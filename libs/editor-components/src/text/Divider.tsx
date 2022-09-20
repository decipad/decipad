import { atoms } from '@decipad/ui';
import { PlateComponent } from '@decipad/editor-types';
import { DraggableBlock } from '../block-management';

export const Divider: PlateComponent = ({ attributes, element, children }) => {
  if (!element) {
    throw new Error('Divider is not a leaf');
  }

  return (
    <DraggableBlock
      blockKind="divider"
      element={element}
      contentEditable={false}
      {...attributes}
    >
      {children}
      <atoms.Divider />
    </DraggableBlock>
  );
};
