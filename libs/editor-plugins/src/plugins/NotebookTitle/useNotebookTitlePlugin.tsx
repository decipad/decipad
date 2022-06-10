import { MyOnChange, MyPlatePlugin } from '@decipad/editor-types';
import { getNodeEntry, getNodeString, isCollapsed } from '@udecode/plate';
import { useCallback, useMemo } from 'react';
import { useDebouncedCallback } from 'use-debounce';

export interface UseNotebookTitlePluginProps {
  readOnly: boolean;
  notebookTitle: string;
  onNotebookTitleChange: (newValue: string) => void;
}

export const useNotebookTitlePlugin = ({
  readOnly,
  notebookTitle,
  onNotebookTitleChange,
}: UseNotebookTitlePluginProps): MyPlatePlugin => {
  const onNotebookTitleChangeDebounced = useDebouncedCallback(
    onNotebookTitleChange,
    1000
  );

  const onChangeNotebookTitle: MyOnChange = useCallback(
    (editor) => () => {
      const { selection } = editor;
      if (!readOnly && selection && isCollapsed(selection)) {
        const [node] = getNodeEntry(editor, [0, 0]);
        const text = getNodeString(node);

        if (text !== notebookTitle) {
          onNotebookTitleChangeDebounced(text);
        }
      }
    },
    [readOnly, onNotebookTitleChangeDebounced, notebookTitle]
  );

  // return a slate plugin
  return useMemo(
    () => ({
      key: 'ON_CHANGE_NOTEBOOK_TITLE_PLUGIN',
      handlers: {
        onChange: onChangeNotebookTitle,
      },
    }),
    [onChangeNotebookTitle]
  );
};
