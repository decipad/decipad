import {
  ELEMENT_EXCALIDRAW,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  useElementMutatorCallback,
} from '@decipad/editor-utils';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { Draw as UIDraw } from '@decipad/ui';
import { DraggableBlock } from '../block-management';

export const Draw: PlateComponent = (props) => {
  const { element } = props;

  assertElementType(element, ELEMENT_EXCALIDRAW);

  const editor = useTEditorRef();

  const saveSketch = useElementMutatorCallback(editor, element, 'data');
  const readOnly = useIsEditorReadOnly();

  return (
    <UIDraw
      draggableBlock={DraggableBlock}
      readOnly={readOnly}
      saveSketch={saveSketch}
      {...props}
    />
  );
};
