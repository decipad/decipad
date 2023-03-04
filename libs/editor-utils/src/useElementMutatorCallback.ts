import { MyElement, MyReactEditor } from '@decipad/editor-types';
import { useCallback } from 'react';
import { findNodePath } from '@udecode/plate';
import { createSetNodes } from '@decipad/editor-ops';

export const useElementMutatorCallback = <
  E extends MyElement,
  PropName extends keyof E
>(
  editor: MyReactEditor,
  element: E | null | undefined,
  propName: PropName,
  sideEffects?: () => void
): ((newValue: E[PropName]) => void) => {
  return useCallback(
    (newValue: E[PropName]) => {
      const at = element && findNodePath(editor, element);
      if (!at) {
        return;
      }
      const mutation = {
        [propName]: newValue,
      };
      const setNodes = createSetNodes('useElementMutatorCallback');

      try {
        setNodes(editor, mutation, { at });
        sideEffects?.();
      } catch (err) {
        console.error(err);
        // WTF: preventing https://linear.app/decipad/issue/ENG-1841/typeerror-converting-circular-structure-to-json]
        if (
          !(err as Error).message.includes(
            'Converting circular structure to JSON'
          )
        ) {
          throw err;
        }
      }
    },
    [editor, element, propName, sideEffects]
  );
};
