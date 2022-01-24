import {
  ELEMENT_CODE_BLOCK,
  ELEMENT_CODE_LINE,
  insertNodes,
  TDescendant,
  TEditor,
} from '@udecode/plate';
import { Editor, Path, Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { CodeBlockElement, Element, BaseElement } from './elements';
import { requireBlockParentPath, requirePathBelowBlock } from './path';

const codeBlockElement = {
  type: ELEMENT_CODE_BLOCK,
  children: [
    {
      type: ELEMENT_CODE_LINE,
      children: [{ text: '' }],
    },
  ],
} as const;

export const insertCodeBlockBelow = (
  editor: TEditor,
  path: Path,
  select = false
): void => {
  insertNodes<TDescendant>(editor, codeBlockElement, {
    at: requirePathBelowBlock(editor, path),
    select,
  });
};

export const insertCodeBlockBelowOrReplace = (
  editor: TEditor,
  path: Path,
  select = false
): void => {
  const blockPath = requireBlockParentPath(editor, path);
  const isBlockEmpty = !Editor.string(editor, blockPath);

  insertCodeBlockBelow(editor, blockPath, select);
  if (isBlockEmpty) {
    Transforms.delete(editor, { at: blockPath });
  }
};

export const isLastLineOfCodeBlock = (
  editor: ReactEditor,
  element: Element
): boolean => {
  try {
    const path = ReactEditor.findPath(editor, element);
    const codeBlock =
      Editor.above<CodeBlockElement>(editor, {
        at: path,
        match: (node) =>
          'type' in node && (node as BaseElement).type === ELEMENT_CODE_BLOCK,
      })?.[0] ?? null;
    return (
      codeBlock != null &&
      element != null &&
      codeBlock.children[codeBlock.children.length - 1] === element
    );
  } catch {
    return false;
  }
};
