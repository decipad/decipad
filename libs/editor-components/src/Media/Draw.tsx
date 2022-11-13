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
import { MutableRefObject, useCallback, useRef } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { DraggableBlock } from '../block-management';
import { applyElementsDiff } from './applyElementsDiff';
import { ExcalidrawRef, ExcalidrawImperativeAPI } from './types';

const DEBOUNCE_SAVE_SKETCH_MS = 1_000;

export const Draw: PlateComponent = ({ element, attributes }) => {
  assertElementType(element, ELEMENT_DRAW);

  const editor = useTEditorRef();
  const readOnly = useIsEditorReadOnly();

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
        }
      },
      [editor, element]
    ),
    DEBOUNCE_SAVE_SKETCH_MS
  );

  const excalidrawRef: ExcalidrawRef | MutableRefObject<undefined> = useRef();

  useEditorChange(
    () => {
      const excalidrawApi = excalidrawRef.current;
      if (excalidrawApi) {
        const api = excalidrawApi as ExcalidrawImperativeAPI;
        api.updateScene({ elements: element.children });
      }
    },
    () => element
  );

  return (
    <UIDraw
      excalidrawRef={excalidrawRef}
      draggableBlock={DraggableBlock}
      readOnly={readOnly}
      elements={element.children}
      onChange={onChange}
      element={element}
      attributes={attributes}
    />
  );
};
