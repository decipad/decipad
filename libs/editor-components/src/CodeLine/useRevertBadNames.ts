import { MyElement, useTEditorRef } from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { findNodePath, getNodeString, insertText } from '@udecode/plate';
import { useSelected } from 'slate-react';
import { useCallback, useEffect, useRef } from 'react';

/**
 * Reverts a CodeLineV2's variable name to the last one if the current one is invalid
 *
 * Special cases if previously empty, or newly empty
 */
export function useRevertBadVarNames(element: MyElement, blockId?: string) {
  const editor = useTEditorRef();
  const computer = useComputer();

  const varName = getNodeString(element);
  const prevVarName = useRef(varName);

  useOnSlateFocusBlur(
    useCallback(() => {
      prevVarName.current = varName;
    }, [varName]),
    useCallback(() => {
      const currentVarName = getNodeString(element);
      const path = findNodePath(editor, element);

      /** does `v` exist? also deletes false positives when `v` is the variable defined in this blockId */
      const varExists = computer.variableExists(currentVarName, blockId);
      const varExisted = computer.variableExists(prevVarName.current, blockId);

      let shouldRevert: boolean;

      if (prevVarName.current === '') {
        // We were previously empty
        shouldRevert = varExists;
      } else if (currentVarName === '') {
        // Var name was emptied
        shouldRevert = !varExisted;
      } else {
        // Revert if the current name is invalid and the previous one was valid
        shouldRevert = varExists ? !varExisted : false;
      }

      // Revert varname to previously good one
      if (shouldRevert && path) {
        // Insert text later so as to not mess with cursor
        setTimeout(() => {
          insertText(editor, prevVarName.current, { at: path });
        });
      }
    }, [editor, element, blockId, computer])
  );
}

function useOnSlateFocusBlur(onFocus: () => void, onBlur: () => void) {
  const selected = useSelected();
  const previouslySelected = useRef(selected);

  useEffect(() => {
    if (selected === previouslySelected.current) {
      return;
    }

    previouslySelected.current = selected;

    if (selected === false) {
      onBlur();
    } else {
      onFocus();
    }
  }, [selected, onBlur, onFocus]);
}
