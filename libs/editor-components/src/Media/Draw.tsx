import {
  DrawElements,
  ELEMENT_DRAW,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { Draw as UIDraw } from '@decipad/ui';
import { findNodePath } from '@udecode/plate';
import { useCallback } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { DraggableBlock } from '../block-management';
import { applyElementsDiff } from './applyElementsDiff';

const DEBOUNCE_SAVE_SKETCH_MS = 1_000;

export const Draw: PlateComponent = ({ element, attributes }) => {
  assertElementType(element, ELEMENT_DRAW);

  console.log('CHILDREN:', element.children);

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

  return (
    <UIDraw
      draggableBlock={DraggableBlock}
      readOnly={readOnly}
      elements={element.children}
      onChange={onChange}
      element={element}
      attributes={attributes}
    />
  );
};
