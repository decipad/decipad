import { replaceNodeChildren } from '@udecode/plate';
import { MyEditor } from '@decipad/editor-types';
import { Path } from 'slate';

export const setCellText = (
  editor: MyEditor,
  path: Path,
  text: string
) => {
  replaceNodeChildren(
    editor,
    {
      at: path,
      nodes: { text },
      removeOptions: {
        voids: true,
      },
    }
  );
}
