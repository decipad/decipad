import { useCallback } from 'react';
import { Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { Element } from '@decipad/editor-types';

export const useElementMutatorCallback = <TElement extends Element>(
  propName: keyof TElement,
  editor: ReactEditor,
  element: TElement
): ((newValue: TElement[typeof propName]) => void) => {
  return useCallback(
    (newValue: TElement[typeof propName]) => {
      const at = ReactEditor.findPath(editor, element);
      const mutation: Partial<TElement> = {
        [propName]: newValue,
      } as unknown as Partial<TElement>;
      Transforms.setNodes(editor, mutation, {
        at,
      });
    },
    [editor, element, propName]
  );
};
