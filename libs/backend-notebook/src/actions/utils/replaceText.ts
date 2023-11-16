import { AnyElement, MyEditor, MyValue } from '@decipad/editor-types';
import {
  EElement,
  TNodeEntry,
  deleteText,
  insertText,
  isElement,
  withoutNormalizing,
} from '@udecode/plate';
import stringify from 'json-stringify-safe';

export const replaceText = (
  editor: MyEditor,
  entry: TNodeEntry<EElement<MyValue> | AnyElement>,
  text: string
): void => {
  withoutNormalizing(editor, () => {
    const [node, path] = entry;
    if (!isElement(node)) {
      throw new Error(`Expected node to be element and is ${stringify(node)}`);
    }
    deleteText(editor, { at: path });
    insertText(editor, text, { at: path });
  });
};
