import {
  DrawElements,
  ELEMENT_EXCALIDRAW,
  PlateComponent,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { Draw as UIDraw } from '@decipad/ui';
import { useCallback, useMemo, useState } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { DraggableBlock } from '../block-management';
import { serializeDrawElements } from './serializeDrawElements';
import { applyDrawDataDiff } from './applyDrawDataDiff';

const DEBOUNCE_SAVE_SKETCH_MS = 1_000;

export const Draw: PlateComponent = ({ element, attributes }) => {
  assertElementType(element, ELEMENT_EXCALIDRAW);

  const readOnly = useIsEditorReadOnly();
  const [previousElements, setPreviousElements] = useState(() =>
    serializeDrawElements(element.elements)
  );

  const applyDiff = useMemo(
    () => applyDrawDataDiff(element.elements),
    [element.elements]
  );

  const onChange = useDebouncedCallback(
    useCallback(
      (newElements: DrawElements) => {
        applyDiff(previousElements, newElements);
        setPreviousElements(serializeDrawElements(element.elements));
      },
      [applyDiff, element.elements, previousElements]
    ),
    DEBOUNCE_SAVE_SKETCH_MS
  );

  return (
    <UIDraw
      draggableBlock={DraggableBlock}
      readOnly={readOnly}
      elements={previousElements}
      onChange={onChange}
      element={element}
      attributes={attributes}
    />
  );
};
