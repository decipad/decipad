import { createOnKeyDownPluginFactory } from '@decipad/editor-plugins';
import { ELEMENT_TD, MyEditor } from '@decipad/editor-types';
import { setSelection } from '@decipad/editor-utils';
import { getBlockAbove, getNode, TElement } from '@udecode/plate';
import { Path } from 'slate';
import { moveSelectionFromCell } from '@udecode/plate-table';

type Edge = 'top' | 'left' | 'bottom' | 'right';

const nextPath = (path: Path, edge: Edge): Path => {
  const vector: [number, number] = (() => {
    if (edge === 'top') return [-1, 0];
    if (edge === 'left') return [0, -1];
    if (edge === 'bottom') return [1, 0];
    if (edge === 'right') return [0, 1];
    return [0, 0];
  })();

  return [
    ...path.slice(0, path.length - 2),
    path[path.length - 2] + vector[0],
    path[path.length - 1] + vector[1],
  ];
};

const withoutCurrentKeyboardEvent = (
  editor: MyEditor,
  callback: () => void
) => {
  const { currentKeyboardEvent } = editor;
  // eslint-disable-next-line no-param-reassign
  editor.currentKeyboardEvent = null;
  callback();
  // eslint-disable-next-line no-param-reassign
  editor.currentKeyboardEvent = currentKeyboardEvent;
};

export const createArrowCellNavigationPlugin = createOnKeyDownPluginFactory<
  MyValue,
  MyEditor
>({
  name: 'ARROW_CELL_NAVIGATION_PLUGIN',
  plugin: (editor: MyEditor) => (event) => {
    /**
     * Only override shift+arrow key behaviour. Plate's withSelectionTable is
     * sufficient for standard arrow key behaviour.
     */
    if (!event.shiftKey) return false;

    const edges: Record<string, Edge> = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'top',
      ArrowDown: 'bottom',
    };

    const edge = edges[event.key];
    if (!edge) return false;

    // Make sure the focus is in a cell
    const cellEntry = getBlockAbove(editor, {
      at: editor.selection?.focus,
      match: { type: ELEMENT_TD },
    });
    if (!cellEntry) return false;

    event.preventDefault();
    event.stopPropagation();

    // Make sure the new focus will be in a cell
    const focusPath = nextPath(cellEntry[1], edge);
    const focusNode = getNode<TElement>(editor, focusPath);
    if (focusNode?.type !== ELEMENT_TD) return false;

    // Hack: Prevent withSelectionTable from reversing the selection
    withoutCurrentKeyboardEvent(editor, () => {
      setSelection(editor, {
        focus: { path: focusPath.concat([0]), offset: 0 },
      });
    });

    return true;
  },
});
