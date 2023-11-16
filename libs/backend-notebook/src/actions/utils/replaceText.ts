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
  const [node, path] = entry;
  if (!isElement(node)) {
    throw new Error(`Expected node to be element and is ${stringify(node)}`);
  }
  withoutNormalizing(editor, () => {
    node.children.forEach((_child, index) => {
      const childPath = [...path, index];
      deleteText(editor, { at: childPath });
    });
    insertText(editor, text, { at: [...path, 0] });
  });
};
