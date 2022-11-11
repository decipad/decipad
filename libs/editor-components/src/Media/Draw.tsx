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
import { useDebouncedCallback } from 'use-debounce';
import { DraggableBlock } from '../block-management';

const DEBOUNCE_SAVE_SKETCH_MS = 1_000;

export const Draw: PlateComponent = (props) => {
  const { element } = props;

  assertElementType(element, ELEMENT_EXCALIDRAW);

  const editor = useTEditorRef();
  const readOnly = useIsEditorReadOnly();

  const onChange = useDebouncedCallback(
    useElementMutatorCallback(editor, element, 'data'),
    DEBOUNCE_SAVE_SKETCH_MS
  );

  return (
    <UIDraw
      draggableBlock={DraggableBlock}
      readOnly={readOnly}
      onChange={onChange}
      {...props}
    />
  );
};
