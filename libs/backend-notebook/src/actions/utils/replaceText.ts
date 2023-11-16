import { AnyElement, MyEditor, MyValue } from '@decipad/editor-types';
import {
  EElement,
  TNodeEntry,
  insertText,
  isElement,
  removeNodeChildren,
  withoutNormalizing,
} from '@udecode/plate';
import stringify from 'json-stringify-safe';

export const replaceText = (
  editor: MyEditor,
  entry: TNodeEntry<EElement<MyValue> | AnyElement>,
  text: string
): void => {
  const [node, path] = entry;
  if (!isElement(node)) {
    throw new Error(`Expected node to be element and is ${stringify(node)}`);
  }
  withoutNormalizing(editor, () => {
    removeNodeChildren(editor, path);
    insertText(editor, text, { at: [...path, 0] });
  });
};
