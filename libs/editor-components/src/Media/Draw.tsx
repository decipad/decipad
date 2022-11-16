import {
  DrawElement,
  DrawElementDescendant,
  DrawElements,
  ELEMENT_DRAW,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useEditorChange, useIsEditorReadOnly } from '@decipad/react-contexts';
import { Draw as UIDraw } from '@decipad/ui';
import { findNodePath, getNode } from '@udecode/plate';
import { dequal } from 'dequal';
import { cloneDeep, extend } from 'lodash';
import { MutableRefObject, useCallback, useRef, useState } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { DraggableBlock } from '../block-management';
import { applyElementsDiffToEditor } from './applyElementsDiffToEditor';
import { fixElements, unfixElements } from './fixElement';
import {
  ExcalidrawRef,
  ExcalidrawImperativeAPI,
  ExcalidrawDrawElement,
  DrawElementsDiff,
} from './types';
import { findElementsDiff } from './findElementsDiff';

const DEBOUNCE_SAVE_SKETCH_MS = 500;

export const Draw: PlateComponent = ({ element, attributes }) => {
  assertElementType(element, ELEMENT_DRAW);

  const editor = useTEditorRef();
  const readOnly = useIsEditorReadOnly();
  const [isInteracting, setIsInteracting] = useState(false);
  const elementRef = useRef(element);
  elementRef.current = element;
  const updating = useRef(false);
  const needsUpdate = useRef(false);

  const previousElements = useRef<DrawElements>(cloneDeep(element.children));
  const nextElements = useRef<Readonly<DrawElements> | undefined>();

  const updateScene = useCallback(() => {
    const excalidrawApi = excalidrawRef.current;
    if (
      excalidrawApi &&
      nextElements.current &&
      !dequal(previousElements.current, nextElements.current)
    ) {
      const api = excalidrawApi as ExcalidrawImperativeAPI;
      const elements = nextElements.current;
      api.updateScene({
        elements: unfixElements(cloneDeep(nextElements.current)),
      });
      previousElements.current = cloneDeep(
        elements
      ) as typeof previousElements.current;
    }
  }, []);

  const onDebouncedUserChange = useDebouncedCallback(
    useCallback(
      (newElements: Readonly<ExcalidrawDrawElement[]>) => {
        updating.current = false;
        const path = findNodePath(editor, element);
        if (path) {
          const elements = fixElements(newElements);
          const diff = findElementsDiff(elementRef.current.children, elements);
          applyElementsDiffToEditor(editor, [element, path], diff);
          nextElements.current = cloneDeep(elements);
        }
        if (needsUpdate.current && !isInteracting) {
          needsUpdate.current = false;
          updateScene();
        }
      },
      [editor, element, isInteracting, updateScene]
    ),
    DEBOUNCE_SAVE_SKETCH_MS
  );

  const lastUserValue = useRef<Readonly<ExcalidrawDrawElement[]> | undefined>();

  const onUserChange = useCallback(
    (newElements: Readonly<ExcalidrawDrawElement[]>) => {
      updating.current = true;
      lastUserValue.current = cloneDeep(newElements);
      onDebouncedUserChange(newElements);
    },
    [onDebouncedUserChange]
  );

  const excalidrawRef: ExcalidrawRef | MutableRefObject<undefined> = useRef();

  const previousEditorElements = useRef(
    element.children as Readonly<DrawElementDescendant[]>
  );

  const applyElementsDiffToDrawing = useCallback(
    (diff: DrawElementsDiff) => {
      let newScene = cloneDeep(previousElements.current);
      for (const a of diff.added) {
        newScene.push(a);
      }
      for (const m of diff.modified) {
        const el = newScene.find((e) => e.id === m.id);
        if (el) {
          extend(el, m);
        }
      }
      newScene = newScene.filter((el) => !diff.removed.includes(el.id));
      nextElements.current = newScene;
      updateScene();
    },
    [updateScene]
  );

  useEditorChange(
    useCallback(
      (draw?: DrawElement) => {
        if (draw) {
          const diff = findElementsDiff(
            previousEditorElements.current,
            draw.children
          );
          applyElementsDiffToDrawing(diff);
        }
      },
      [applyElementsDiffToDrawing]
    ),
    (): DrawElement | undefined => {
      // refetch the element
      const path = findNodePath(editor, element);
      if (path) {
        return getNode<DrawElement>(editor, path) ?? undefined;
      }
      return undefined;
    }
  );

  return (
    <UIDraw
      excalidrawRef={excalidrawRef}
      draggableBlock={DraggableBlock}
      readOnly={readOnly}
      elements={cloneDeep(previousElements.current)}
      onChange={onUserChange}
      onInteractingChange={setIsInteracting}
      element={element}
      attributes={attributes}
      editor={editor}
    />
  );
};
