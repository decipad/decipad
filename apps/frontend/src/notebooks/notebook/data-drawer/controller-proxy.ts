import { DataTabChildrenElement, TopLevelValue } from '@decipad/editor-types';
import { EditorController } from '@decipad/notebook-tabs';
import { isElement, TOperation } from '@udecode/plate-common';
import { Path } from 'slate';

export const findTopLevelEntry = (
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
  return (op: TOperation) => {
    if (op.type === 'set_selection') {
      return;
    }

    //
    // We must find it each time, because it could happen that the editor blocks,
    // have shifted around, and therefore wouldn't catch this
    //
    const entry = findTopLevelEntry(controller, blockId);
    if (entry == null) {
      return;
    }

    const [, path] = entry;

    controller.apply({
      ...op,
      path: [...path, ...op.path.slice(1)],
    });
  };
};
