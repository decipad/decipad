import {
  blockSelectionSelectors,
  copySelectedBlocks,
} from '@udecode/plate-selection';
import { ClipboardEvent } from 'react';
import { BaseElement, MyEditor } from '@decipad/editor-types';
import { nanoid } from 'nanoid';

/**
 * Override default onCopy behaviour for editor, use copy blocks when blocks are selected.
 */
export const editorOnCopy = (
  e: ClipboardEvent<HTMLDivElement>,
  editor: MyEditor
) => {
  const blocksSelected = blockSelectionSelectors.selectedIds().size > 0;
  if (blocksSelected) {
    e.preventDefault();
    e.stopPropagation();
    copySelectedBlocks(editor);
  }
  window.renameId = renameId;
};

const renameId = (children: BaseElement[]) => {
  const workingSet = [...children];
  const idMap: Record<string, string> = {};

  // renamed ids
  while (workingSet.length > 0) {
    const node = workingSet.shift()!;
    if (node.id) {
      idMap[node.id] = nanoid();
      node.id = idMap[node.id];
    }
    if (node.children) {
      workingSet.push(...(node.children as BaseElement[]));
    }
  }
  // update references
  workingSet.push(...children);
  while (workingSet.length) {
    const node = workingSet.shift()!;

    if (node.type === 'smart-ref' && (node.blockId as string) in idMap) {
      node.blockId = idMap[node.blockId as string];
    }

    if (node.children) {
      workingSet.push(...(node.children as BaseElement[]));
    }
  }
};
