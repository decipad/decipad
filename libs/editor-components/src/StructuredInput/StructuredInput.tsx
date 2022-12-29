import { ELEMENT_STRUCTURED_IN, PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { DraggableBlock } from '@decipad/ui';

export const StructuredInput: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  assertElementType(element, ELEMENT_STRUCTURED_IN);

  return (
    <DraggableBlock blockKind="codeLine">
      <div
        {...attributes}
        id={element.id}
        css={{ backgroundColor: '#fafafa', padding: '16px', display: 'flex' }}
      >
        {children}
      </div>
    </DraggableBlock>
  );
};
