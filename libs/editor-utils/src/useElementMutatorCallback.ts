import { MyElement, MyReactEditor } from '@decipad/editor-types';
import { useCallback } from 'react';
import { findNodePath, setNodes } from '@udecode/plate';
import { Path } from 'slate';

export const useElementMutatorCallback = <E extends MyElement>(
  editor: MyReactEditor,
  element: E,
  propName: keyof E,
  sideEffects?: () => void
): ((newValue: E[typeof propName]) => void) => {
  return useCallback(
    (newValue: E[typeof propName]) => {
      const at = findNodePath(editor, element);
      const mutation = {
        [propName]: newValue,
      } as unknown as Partial<E>;
      setNodes(editor, mutation, { at });
      sideEffects?.();
    },
    [editor, element, propName, sideEffects]
  );
};

export const usePathMutatorCallback = <E extends MyElement>(
  editor: MyReactEditor,
  path: Path,
  propName: string,
  sideEffects?: () => void
): ((newValue: E[typeof propName]) => void) => {
  return useCallback(
    (newValue: E[typeof propName]) => {
      const mutation = {
        [propName]: newValue,
      } as unknown as Partial<E>;
      setNodes(editor, mutation, { at: path });
      sideEffects?.();
    },
    [editor, path, propName, sideEffects]
  );
};
