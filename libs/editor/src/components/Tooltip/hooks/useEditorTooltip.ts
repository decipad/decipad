import { getParent, isCollapsed, useStoreEditorState } from '@udecode/plate';
import { RefObject, useEffect, useRef, useState } from 'react';
import { Editor } from 'slate';
import { ReactEditor } from 'slate-react';
import { isInCompatibleBlocks } from '../utils/isInCompatibleBlocks';

interface UseEditorTooltip {
  ref: RefObject<HTMLDivElement>;
  active: boolean;
  currentBlockType: null | string;
}

export const useEditorTooltip = (): UseEditorTooltip => {
  const editor = useStoreEditorState();
  const ref = useRef<HTMLDivElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [currentBlockType, setCurrentBlockType] = useState<null | string>(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const el = ref.current;

    if (editor) {
      const { selection } = editor;

      if (
        selection &&
        ReactEditor.isFocused(editor) &&
        !isCollapsed(selection) &&
        Editor.string(editor, selection) !== '' &&
        isInCompatibleBlocks(editor)
      ) {
        const parentEntry = getParent(editor, selection);

        if (parentEntry) {
          const [node] = parentEntry;

          setCurrentBlockType(node.type);
        }

        const domSelection = window.getSelection();
        const domRange = domSelection?.getRangeAt(0);
        const rect = domRange?.getBoundingClientRect();

        setIsActive(true);

        if (el && rect) {
          el.style.opacity = '1';
          el.style.top = `${
            rect.top + window.scrollY - el.offsetHeight - 10
          }px`;
          el.style.left = `${
            rect.left + window.scrollX - el.offsetWidth / 2 + rect.width / 2
          }px`;
        }
      }
    }

    return () => {
      if (el) {
        el.removeAttribute('style');
      }
      setIsActive(false);
    };
  });

  return {
    ref,
    active: isActive,
    currentBlockType,
  };
};
