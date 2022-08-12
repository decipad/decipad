import { atoms } from '@decipad/ui';
import {
  ELEMENT_COLUMNS,
  ELEMENT_VARIABLE_DEF,
  PlateComponent,
} from '@decipad/editor-types';
import { DraggableBlock } from '..';

export const Columns: PlateComponent = ({ attributes, children, element }) => {
  if (!element || element.type !== ELEMENT_COLUMNS) {
    throw new Error('Columns is meant to render columns elements');
  }
  if ('data-slate-leaf' in attributes) {
    throw new Error('Columns is not a leaf');
  }

  return (
    <div {...attributes}>
      <DraggableBlock
        blockKind="interactive"
        element={element}
        canDrop={(_, monitor) => monitor.getItemType() === ELEMENT_VARIABLE_DEF}
      >
        <atoms.EditorColumns>{children}</atoms.EditorColumns>
      </DraggableBlock>
    </div>
  );
};
