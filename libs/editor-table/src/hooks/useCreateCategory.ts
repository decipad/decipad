import { TableHeaderElement, useTEditorRef } from '@decipad/editor-types';
import { setNodes } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { useCallback } from 'react';
import { Path } from 'slate';

export function useCreateCategory(
  element: TableHeaderElement,
  path: Path | undefined
): (newCategoryName: string) => void {
  const editor = useTEditorRef();

  const onCreateCategory = useCallback(
    (newCategoryName: string): void => {
      if (!path) return;

      setNodes(
        editor,
        {
          definedCategories: [
            ...(element.definedCategories ?? []),
            {
              categoryId: nanoid(),
              categoryName: newCategoryName,
              type: 'string',
              categoryItems: [],
            },
          ],
        } satisfies Partial<TableHeaderElement>,
        {
          at: path,
        }
      );
    },
    [editor, element.definedCategories, path]
  );

  return onCreateCategory;
}
