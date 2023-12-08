import { replaceNodeChildren, withoutNormalizing } from '@udecode/plate-common';
import { MyEditor } from '@decipad/editor-types';
import { Path } from 'slate';
import { setSelection } from '@decipad/editor-utils';

export const setCellText = (editor: MyEditor, path: Path, text: string) => {
  withoutNormalizing(editor, () => {
    const { selection } = editor;

    replaceNodeChildren(editor, {
      at: path,
      nodes: { text },
      removeOptions: {
        voids: true,
      },
    });

    /**
     * Performing replaceNodeChildren on the selected node causes the
     * selection to move to the previous node. Manually restore the selection
     * to mitigate this.
     */
    if (selection) {
      setSelection(editor, selection);
    }
  });
};
