import {
  getNode,
  insertText,
  PlateEditor,
  TDescendant,
  unwrapNodes,
  withoutNormalizing,
} from '@udecode/plate';
import { Path } from 'slate';

export const removeMagicNumberInput = (editor: PlateEditor, path: Path) =>
  withoutNormalizing(editor, () => {
    const { trigger } = getNode(editor, path) as TDescendant;

    insertText(editor, trigger, {
      at: { path: [...path, 0], offset: 0 },
    });
    unwrapNodes(editor, {
      at: path,
    });
  });
