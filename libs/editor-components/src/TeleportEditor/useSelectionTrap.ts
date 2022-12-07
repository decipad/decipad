import { MyEditor } from '@decipad/editor-types';
import { TOperation } from '@udecode/plate';
import { useEffect } from 'react';

export const useSelectionTrap = (
  editor: MyEditor,
  shouldPreventJumpingOut: boolean
) => {
  useEffect(() => {
    if (!shouldPreventJumpingOut) return;

    const { apply } = editor;
    const tracker = trackLastEvent();

    const overrideApply: typeof apply = (operation) => {
      if (operation.type === 'set_selection') {
        const isKeydown = tracker.lastEvent === 'keydown';
        const outsideBlock = !isSelectionInsideBlock(operation);

        if (isKeydown && outsideBlock) {
          return;
        }
      }
      return apply(operation);
    };

    // eslint-disable-next-line no-param-reassign
    editor.apply = overrideApply;

    return () => {
      // eslint-disable-next-line no-param-reassign
      editor.apply = apply;
      tracker.unsubscribe();
    };
  }, [editor, shouldPreventJumpingOut]);
};

const isSelectionInsideBlock = (operation: TOperation) => {
  if (operation.type !== 'set_selection') return null;

  const focusRoot = operation.properties?.focus?.path[0];
  const anchorRoot = operation.properties?.anchor?.path[0];

  const newFocus = operation.newProperties?.focus?.path[0];
  const newAnchor = operation.newProperties?.anchor?.path[0];

  return (
    focusRoot === anchorRoot &&
    focusRoot === newFocus &&
    anchorRoot === newAnchor
  );
};

type LastEvent = 'keydown' | 'mousedown' | undefined;

const trackLastEvent = () => {
  const tracker = {
    lastEvent: undefined as LastEvent,
    unsubscribe: () => {
      document.removeEventListener('mousedown', onWindowMouseDown, true);
      document.removeEventListener('keydown', onWindowKeyDown, true);
    },
  };

  const onWindowMouseDown = () => {
    tracker.lastEvent = 'mousedown';
  };

  const onWindowKeyDown = () => {
    tracker.lastEvent = 'keydown';
  };

  document.addEventListener('mousedown', onWindowMouseDown, true);
  document.addEventListener('keydown', onWindowKeyDown, true);

  return tracker;
};
