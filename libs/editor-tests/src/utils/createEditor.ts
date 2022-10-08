import { MyEditor } from '@decipad/editor-types';
import { createPlateEditor } from '@udecode/plate';
import { plugins } from '@decipad/editor';
import { Computer } from '@decipad/computer';
import { getDefined } from '@decipad/utils';
import { loadDoc } from './loadDoc';

export const createEditor = (docPath?: string): MyEditor => {
  const computer = new Computer();
  const editor = createPlateEditor({ plugins: plugins(computer) });
  editor.children = getDefined(
    (docPath != null && loadDoc(docPath).children) || undefined
  );
  return editor;
};
