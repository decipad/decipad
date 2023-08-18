import {
  assertElementType,
  insertNodes,
  placeholderForCalculationLine,
} from '@decipad/editor-utils';
import { ELEMENT_JS_CODE_BLOCK, PlateComponent } from '@decipad/editor-types';
import { DraggableBlock } from '../block-management';
import { CodeEditor } from '@decipad/ui';

export const JSCodeBlock: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_JS_CODE_BLOCK);

  const { id: lineId } = element;

  return (
    <DraggableBlock
      id={lineId}
      blockKind="codeLine"
      element={element}
      {...attributes}
      dependencyId={lineId}
      // {...turnIntoProps}
      // hasPreviousSibling={siblingCodeLines?.hasPrevious}
    >
      <div>
        <hr />
        {children}
        <hr />
      </div>
    </DraggableBlock>
  );
};
