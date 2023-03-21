import {
  TimelineElement,
  TimelineHeaderElement,
} from 'libs/editor-types/src/timeline';
import { useCallback } from 'react';
import { findNodePath, insertNodes, nanoid } from '@udecode/plate';
import { ELEMENT_TIMELINE_TH, useTEditorRef } from '@decipad/editor-types';
import { Identifier } from '../types';

interface UseTimelineActionsReturn {
  onInsertIdentifier: (identifier: Identifier) => void;
}

export const useTimelineActions = (
  element: TimelineElement
): UseTimelineActionsReturn => {
  const editor = useTEditorRef();
  return {
    onInsertIdentifier: useCallback(
      (identifier) => {
        const path = findNodePath(editor, element);
        if (path) {
          const nextColumnIndex = element.children[1].children.length + 1;
          insertNodes<TimelineHeaderElement>(
            editor,
            {
              id: nanoid(),
              type: ELEMENT_TIMELINE_TH,
              sourceBlockId: identifier.blockId,
              children: [
                {
                  text: '',
                },
              ],
            },
            { at: [...path, 1, nextColumnIndex] }
          );
        }
      },
      [editor, element]
    ),
  };
};
