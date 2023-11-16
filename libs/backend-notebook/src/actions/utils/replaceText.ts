import { AnyElement, MyEditor, MyValue } from '@decipad/editor-types';
import {
  EElement,
  TNodeEntry,
  insertText,
  isElement,
  isText,
  removeNodes,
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
    node.children.reverse().forEach((child, childIndex) => {
      if (!isText(child)) {
        throw new Error(`child is not text: ${stringify(child)}`);
      }
      const childPath = [...path, node.children.length - childIndex - 1];

      removeNodes(editor, { at: childPath });
    });
    insertText(editor, text, { at: [...path, 0] });
  });
};
