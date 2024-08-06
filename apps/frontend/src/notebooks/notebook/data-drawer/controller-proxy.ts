import { DataTabChildrenElement, TopLevelValue } from '@decipad/editor-types';
import { EditorController } from '@decipad/notebook-tabs';
import { isElement, TOperation } from '@udecode/plate-common';
import { Path } from 'slate';

const findTopLevelEntry = (
  controller: EditorController,
  blockId: string
): [TopLevelValue | DataTabChildrenElement, Path] | undefined => {
  for (const [index, topLevel] of controller.children.entries()) {
    for (const [childIndex, child] of topLevel.children.entries()) {
      if (!isElement(child)) continue;

      if (child.id === blockId) {
        return [child, [index, childIndex]];
      }
    }
  }

  return undefined;
};

export const controllerProxy = (
  controller: EditorController,
  blockId: string
): ((op: TOperation) => void) => {
  const entry = findTopLevelEntry(controller, blockId);
  if (entry == null) {
    throw new Error('Could not find this block');
  }

  const [child, path] = entry;

  return (op: TOperation) => {
    if (op.type === 'set_selection') {
      return;
    }

    debugger;

    controller.apply({
      ...op,
      path: [...path, ...op.path],
    });
  };
};
