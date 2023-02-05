import { DraggableBlock } from '@decipad/editor-components';
import { ELEMENT_COLUMNS, PlateComponent } from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { EditorColumns } from '@decipad/ui';

export const Columns: PlateComponent = ({ attributes, children, element }) => {
  if (!element || element.type !== ELEMENT_COLUMNS) {
    throw new Error('Columns is meant to render columns elements');
  }
  if ('data-slate-leaf' in attributes) {
    throw new Error('Columns is not a leaf');
  }

  const computer = useComputer();
  const childrenIds = element.children.map((child) => child.id);

  const blocksInUse = computer.blocksInUse$.use(...childrenIds);
  const inUse = Array.isArray(blocksInUse) && blocksInUse.length !== 0;

  return (
    <DraggableBlock
      blockKind="columns"
      element={element}
      disableDrag
      onDelete={inUse ? blocksInUse : undefined}
      {...attributes}
    >
      <EditorColumns>{children}</EditorColumns>
    </DraggableBlock>
  );
};
