import { getChildren, unwrapNodes, withoutNormalizing } from '@udecode/plate';
import { NodeEntry } from 'slate';
import { MyEditor, SmartRefElement } from '@decipad/editor-types';

export const removeSmartRef = (
  editor: MyEditor,
  entry: NodeEntry<SmartRefElement>
) =>
  withoutNormalizing(editor, () => {
    const [text] = getChildren(entry);

    unwrapNodes(editor, {
      at: text[1],
    });
  });
