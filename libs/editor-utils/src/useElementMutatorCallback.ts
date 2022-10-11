import { MyElement, MyReactEditor } from '@decipad/editor-types';
import { useCallback, MutableRefObject } from 'react';
import { findNodePath, setNodes } from '@udecode/plate';
import { resolveNode } from './resolveNode';

export const useElementMutatorCallback = <E extends MyElement>(
  editor: MyReactEditor,
  element: E | MutableRefObject<E>,
  propName: keyof E,
  sideEffects?: () => void
): ((newValue: E[typeof propName]) => void) => {
  return useCallback(
    (newValue: E[typeof propName]) => {
      const at = findNodePath(editor, resolveNode(element));
      const mutation = {
        [propName]: newValue,
      } as unknown as Partial<E>;
      setNodes(editor, mutation, { at });
      sideEffects?.();
    },
    [editor, element, propName, sideEffects]
  );
};
