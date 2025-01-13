import { MyElement, MyNode, MyEditor } from '@decipad/editor-types';
import {
  findNodePath,
  replaceNodeChildren,
  setNodes,
} from '@udecode/plate-common';

export const setNodeProperty = <N extends MyNode, K extends keyof N>(
  editor: MyEditor,
  node: N,
  key: K,
  value: unknown extends N[K] ? never : N[K]
) => {
  const path = findNodePath(editor, node);
  if (!path) return;
  setNodes(editor, { [key]: value }, { at: path });
};

export const setNodeText = (
  editor: MyEditor,
  node: MyElement,
  text: string
) => {
  const path = findNodePath(editor, node);
  if (!path) return;
  replaceNodeChildren(editor, {
    at: path,
    nodes: [{ text }],
  });
};

const normalizeNumber = (value: string, allowNegative: boolean) => {
  let normalizedValue = value;

  // Remove all characters except digits and '.'
  normalizedValue = normalizedValue.replaceAll(/[^0-9.]/g, '');

  // Reinsert '-' at start of number
  if (allowNegative && value.startsWith('-')) {
    normalizedValue = `-${normalizedValue}`;
  }

  return normalizedValue;
};

export const normalizeRationalNumber = (value: string) =>
  normalizeNumber(value, true);

export const normalizeNonNegativeNumber = (value: string) =>
  normalizeNumber(value, false);
