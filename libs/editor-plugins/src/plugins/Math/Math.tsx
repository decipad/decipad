import { DraggableBlock } from '@decipad/editor-components';
import { ELEMENT_MATH, PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { MathBlock as UIMathBlock } from '@decipad/ui';

const Math: PlateComponent = ({ attributes, element, children }) => {
  assertElementType(element, ELEMENT_MATH);

  return (
    <DraggableBlock
      element={element}
      blockKind="math"
      contentEditable={false}
      {...attributes}
    >
      <UIMathBlock blockId={element.blockId} />
      {children}
    </DraggableBlock>
  );
};

// Default export so we can use React.lazy
export default Math;
