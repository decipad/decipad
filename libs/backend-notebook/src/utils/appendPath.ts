import type { RootEditor } from '@decipad/editor-types';
import type { Path } from 'slate';

const firstTabPos = 1;

export const appendPath = (editor: RootEditor): Path => {
  const firstTab = editor.children[firstTabPos];
  const firstTabNextChildIndex = firstTab.children.length;
  return [firstTabPos, firstTabNextChildIndex];
};
