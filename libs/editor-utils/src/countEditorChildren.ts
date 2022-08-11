import { MyEditor, ELEMENT_COLUMNS } from '@decipad/editor-types';

export const getExistingType = (
  editor: MyEditor,
  type: string,
  variant: string
): number => {
  let count = 0;
  for (const child of editor.children) {
    if (child.type === type && child.variant === variant) {
      count += 1;
    } else if (child.type === ELEMENT_COLUMNS) {
      for (const childCol of child.children) {
        if (childCol.type === type && childCol.variant === variant) {
          count += 1;
        }
      }
    }
  }
  return count;
};
