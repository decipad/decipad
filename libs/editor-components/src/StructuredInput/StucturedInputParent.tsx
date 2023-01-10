import {
  ELEMENT_STRUCTURED_IN_PARENT,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useComputer } from '@decipad/react-contexts';
import { useTurnIntoProps } from '../utils';
import { DraggableBlock } from '../block-management';

export const StructuredInputParent: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  assertElementType(element, ELEMENT_STRUCTURED_IN_PARENT);

  const editor = useTEditorRef();
  console.log(editor.children);

  return (
    <div {...attributes} css={{ display: 'flex', flexDirection: 'column' }}>
      <DraggableBlock element={element} blockKind="codeLine">
        {children}
      </DraggableBlock>
    </div>
  );
};
