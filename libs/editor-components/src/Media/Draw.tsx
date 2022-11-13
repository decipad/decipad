import {
  DrawElements,
  ELEMENT_DRAW,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useEditorChange, useIsEditorReadOnly } from '@decipad/react-contexts';
import { Draw as UIDraw } from '@decipad/ui';
import { findNodePath } from '@udecode/plate';
import { dequal } from 'dequal';
import { MutableRefObject, useCallback, useRef, useState } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { DraggableBlock } from '../block-management';
import { applyElementsDiff } from './applyElementsDiff';
import { ExcalidrawRef, ExcalidrawImperativeAPI } from './types';

const DEBOUNCE_SAVE_SKETCH_MS = 1_000;

export const Draw: PlateComponent = ({ element, attributes }) => {
  assertElementType(element, ELEMENT_DRAW);

  const editor = useTEditorRef();
  const readOnly = useIsEditorReadOnly();
  const [isInteracting, setIsInteracting] = useState(false);
  const [previousElements, setPreviousElements] = useState<
    DrawElements | undefined
  >();

  const updateScene = useCallback(() => {
    const excalidrawApi = excalidrawRef.current;
    if (excalidrawApi && !dequal(previousElements, element.children)) {
      const api = excalidrawApi as ExcalidrawImperativeAPI;
      api.updateScene({ elements: element.children });
      setPreviousElements(element.children);
    }
  }, [element.children, previousElements]);

  const onChange = useDebouncedCallback(
    useCallback(
      (newElements: DrawElements) => {
        const path = findNodePath(editor, element);
        if (path) {
          applyElementsDiff(
            editor,
            [element, path],
            element.children,
            newElements
          );
          if (!isInteracting) {
            updateScene();
          }
        }
      },
      [editor, element, isInteracting, updateScene]
    ),
    DEBOUNCE_SAVE_SKETCH_MS
  );

  const excalidrawRef: ExcalidrawRef | MutableRefObject<undefined> = useRef();

  useEditorChange(
    useCallback(() => {
      if (!isInteracting) {
        updateScene();
      }
    }, [isInteracting, updateScene]),
    () => element
  );

  return (
    <UIDraw
      excalidrawRef={excalidrawRef}
      draggableBlock={DraggableBlock}
      readOnly={readOnly}
      elements={element.children}
      onChange={onChange}
      onInteractingChange={setIsInteracting}
      element={element}
      attributes={attributes}
    />
  );
};
