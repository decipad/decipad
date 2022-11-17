import { PlateComponent } from '@decipad/editor-types';
import { DraggableBlock } from '../block-management';

export const TodoList: PlateComponent = ({ attributes, children, element }) => {
  if (!element) {
    throw new Error('TodoList is not a leaf');
  }

  return (
    <DraggableBlock blockKind="list" element={element} {...attributes}>
      <div>{children}</div>
    </DraggableBlock>
  );
};
