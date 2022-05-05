import { ELEMENT_LIC, ELEMENT_UL } from '@decipad/editor-types';
import {
  getParent,
  isCollapsed,
  toggleList,
  toggleNodeType,
  usePlateEditorRef,
  usePlateSelection,
} from '@udecode/plate';
import { useCallback, useEffect, useState } from 'react';
import { Editor, Element } from 'slate';
import { ReactEditor } from 'slate-react';
import {
  allowsTextStyling,
  getPathContainingSelection,
} from '@decipad/editor-utils';
import { dequal } from 'dequal';

interface UseEditorTooltip {
  isActive: boolean;
  currentBlockType: null | string;
  toggleElementType: (type: string) => void;
  position?: Position;
}

export interface Position {
  top: number;
  left: number;
}

export const useEditorTooltip = (): UseEditorTooltip => {
  const editor = usePlateEditorRef();
  const [isActive, setIsActive] = useState(false);
  const [currentBlockType, setCurrentBlockType] = useState<null | string>(null);
  const [position, setPosition] = useState<Position | undefined>();

  const selection = usePlateSelection();

  // As long as we only ever `setIsActive(true)` we don't cause infinite update loops
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (
      selection &&
      ReactEditor.isFocused(editor) &&
      !isCollapsed(selection) &&
      Editor.string(editor, selection) !== '' &&
      allowsTextStyling(editor, getPathContainingSelection(editor))
    ) {
      const parentEntry = getParent(editor, selection);

      if (parentEntry) {
        const [node] = parentEntry;

        setCurrentBlockType(node.type);
      }

      const domSelection = window.getSelection();
      const domRange = domSelection?.getRangeAt(0);
      const rect = domRange?.getBoundingClientRect();

      if (rect) {
        if (!isActive) {
          setIsActive(true);
        }
        const newPosition = {
          top: rect.top + window.scrollY - 10,
          left: rect.left + window.scrollX + rect.width / 2,
        };
        if (!dequal(newPosition, position)) {
          setPosition(newPosition);
        }
      }
    } else if (isActive) {
      setIsActive(false);
    }
  }, [editor, isActive, position, selection]);

  const toggleElementType = useCallback(
    (type: string) => {
      if (selection) {
        if (type === ELEMENT_UL) {
          toggleList(editor, { type });
          editor.selection = null;
          setIsActive(false);
        }
        const parentEntry = getParent(editor, selection);
        if (parentEntry) {
          const [node] = parentEntry;

          if (Element.isElement(node) && node.type === ELEMENT_LIC) {
            toggleList(editor, { type: ELEMENT_UL });
          }
        }
        toggleNodeType(editor, { activeType: type });
        editor.selection = null;
        setIsActive(false);
      }
    },
    [editor, selection]
  );

  return {
    isActive,
    currentBlockType,
    toggleElementType,
    position,
  };
};
