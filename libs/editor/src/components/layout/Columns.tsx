import { atoms } from '@decipad/ui';
import { ELEMENT_COLUMNS } from '../../elements';
import { PlateComponent } from '../../types';
import { DraggableBlock } from '../block-management';

export const Columns: PlateComponent = ({ attributes, children, element }) => {
  if (!element || element.type !== ELEMENT_COLUMNS) {
    throw new Error('CodeBlock is meant to render code block elements');
  }
  if ('data-slate-leaf' in attributes) {
    throw new Error('CodeBlock is not a leaf');
  }

  return (
    <div {...attributes}>
      <DraggableBlock blockKind="columns" element={element}>
        <atoms.EditorColumns>{children}</atoms.EditorColumns>
      </DraggableBlock>
    </div>
  );
};
