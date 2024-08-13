import { useComputer } from '@decipad/editor-hooks';
import {
  PlateComponent,
  ELEMENT_MATRIX,
  useMyEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { DraggableBlock } from '@decipad/editor-components';

export const Matrix: PlateComponent<{ variableName: string }> = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_MATRIX);

  return (
    <DraggableBlock
      element={element}
      blockKind="editorWideTable"
      {...attributes}
    >
      {children}
    </DraggableBlock>
  );
};
