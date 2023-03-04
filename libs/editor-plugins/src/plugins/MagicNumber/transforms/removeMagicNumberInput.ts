import {
  getNode,
  TElement,
  unwrapNodes,
  withoutNormalizing,
} from '@udecode/plate';
import { Path } from 'slate';
import { MyEditor } from '@decipad/editor-types';
import { createInsertText } from '@decipad/editor-ops';

export const removeMagicNumberInput = (editor: MyEditor, path: Path) =>
  withoutNormalizing(editor, () => {
    const insertText = createInsertText('removeMagicNumberInput');

    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const { trigger } = getNode<TElement>(editor, path)!;

    insertText(editor, trigger as string, {
      at: { path: [...path, 0], offset: 0 },
    });
    unwrapNodes(editor, {
      at: path,
    });
  });
