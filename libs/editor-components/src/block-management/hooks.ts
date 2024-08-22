import {
  useComputer,
  useNodePath,
  usePathMutatorCallback,
} from '@decipad/editor-hooks';
import type { MyEditor, MyElement, MyNode } from '@decipad/editor-types';
import { requirePathBelowBlock, setSelection } from '@decipad/editor-utils';
import {
  findNode,
  findNodePath,
  getStartPoint,
  hasNode,
  insertElements,
  removeNodes,
  setNodes,
} from '@udecode/plate-common';
import { blockSelectionSelectors } from '@udecode/plate-selection';
import { useCallback } from 'react';
import utils from './utils';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { controllerActionsFactory } from '@decipad/notebook-tabs';
import { assert } from '@decipad/utils';

type OnDelete = (() => void) | 'none' | undefined;

type BlockActionParams = {
  editor: MyEditor;
  element: MyElement;
};

function getSelection(): [boolean, Set<string>] {
  const selected = blockSelectionSelectors.selectedIds() as Set<string>;
  return [selected.size > 1, selected];
}

export const useFancyBlockActions = () => {
  const controller = useNotebookWithIdState((s) => s.controller);
  assert(controller != null);

  return controllerActionsFactory(controller);
};

export const useBlockActions = ({ editor, element }: BlockActionParams) => {
  const nodePath = useNodePath(element);
  const computer = useComputer();

  const setIsHidden = usePathMutatorCallback(
    editor,
    nodePath,
    'isHidden' as keyof MyNode,
    'DraggableBlock'
  );

  const onDelete = useCallback(
    (parentOnDelete?: OnDelete): void => {
      const path = findNodePath(editor, element);
      const onDeleteInternal = () => {
        const [isMultipleSelection, blockSelectedIds] = getSelection();

        if (isMultipleSelection) {
          for (const id of blockSelectedIds.values()) {
            const entry = findNode(editor, { match: { id } });
            if (!entry) continue;
            removeNodes(editor, { at: entry[1] });
          }

          return;
        }
        if (path) {
          removeNodes(editor, {
            at: path,
          });
          if (hasNode(editor, path)) {
            const point = getStartPoint(editor, path);
            setSelection(editor, {
              anchor: point,
              focus: point,
            });
          }
        }
      };

      if (path) {
        if (typeof parentOnDelete === 'function') {
          parentOnDelete();
        }
        onDeleteInternal();
      }
    },
    [editor, element]
  );

  const onDuplicate = useCallback(async () => {
    const [isMultipleSelection, blockSelectedIds] = getSelection();

    if (isMultipleSelection) {
      const nodes = [];
      let largestPath = 0;
      for (const id of blockSelectedIds.values()) {
        const entry = findNode<MyElement>(editor, { match: { id } });
        if (!entry) continue;
        const [node, path] = entry;
        // eslint-disable-next-line no-await-in-loop
        nodes.push(await utils.cloneProxy(computer, node));
        if (path[0] > largestPath) {
          [largestPath] = path;
        }
      }

      insertElements(editor, nodes, {
        at: requirePathBelowBlock(editor, [largestPath]),
      });
      return;
    }

    const path = findNodePath(editor, element);
    if (!path) return;

    const newEl = await utils.cloneProxy(computer, element);
    insertElements(editor, newEl, {
      at: requirePathBelowBlock(editor, path),
    });
  }, [computer, editor, element]);

  const onShowHide = useCallback(
    (a: 'show' | 'hide') => {
      const [isMultipleSelection, blockSelectedIds] = getSelection();

      if (isMultipleSelection) {
        for (const id of blockSelectedIds.values()) {
          const entry = findNode<MyElement>(editor, { match: { id } });
          if (!entry) continue;
          const [, path] = entry;
          setNodes(editor, { isHidden: a === 'hide' }, { at: path });
        }
        return;
      }

      if (a === 'show') setIsHidden(false, 'showing');

      if (a === 'hide') setIsHidden(true, 'hiding');
    },
    [editor, setIsHidden]
  );

  return { onDelete, onDuplicate, onShowHide };
};
