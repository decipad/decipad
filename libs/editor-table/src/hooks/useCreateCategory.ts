import { TableHeaderElement, useTEditorRef } from '@decipad/editor-types';
import { setNodes } from '@udecode/plate';
import { useCallback } from 'react';
import { Path } from 'slate';

export function useCreateCategory(path: Path | undefined): () => void {
  const editor = useTEditorRef();

  const onCreateCategory = useCallback((): void => {
    if (!path) return;
    setNodes(
      editor,
      {
        definedCategory: {
          type: 'string',
          categoryItems: [],
        },
      } satisfies Partial<TableHeaderElement>,
      {
        at: path,
      }
    );
  }, [editor, path]);

  return onCreateCategory;
}
