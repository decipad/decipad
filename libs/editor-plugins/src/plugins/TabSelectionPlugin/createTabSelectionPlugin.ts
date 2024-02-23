import {
  ENode,
  getNextNode,
  getNode,
  getPreviousNode,
  getStartPoint,
  TNodeEntry,
  Value,
} from '@udecode/plate-common';
import { createOnKeyDownPluginFactory } from '../../pluginFactories';
import { MyGenericEditor, MyValue } from '@decipad/editor-types';

const getNextInColumn = (editor: MyGenericEditor<Value>, path: Location) => {
  const node = getNode(editor, path);
  if (node?.type !== 'column') return;
  const nextNode = getNextNode(editor, {
    at: path,
  });
  if (!nextNode) return;
  return nextNode;
};

export const createTabSelectionPlugin = createOnKeyDownPluginFactory({
  name: 'TAB_INDEX_PLUGIN',
  plugin: (editor) => (event) => {
    const { selection } = editor;
    window.editor = editor;
    window.getNextNode = getNextNode;
    window.getPreviousNode = getPreviousNode;
    window.getNode = getNode;
    let nextNode: TNodeEntry<ENode<MyValue>> | undefined;

    const currentNode = getNode(editor, [selection?.anchor.path[0] ?? 0]);

    const isColumn = currentNode?.type === 'column';
    console.log('currentPath', selection?.anchor);
    console.log('currentNode', currentNode);

    if (!event.shiftKey && event.key === 'Tab') {
      nextNode = getNextNode(editor, {
        at: [selection?.anchor.path[0] ?? 0],
      });
    } else if (event.shiftKey && event.key === 'Tab') {
      nextNode = getPreviousNode(editor, {
        at: [selection?.anchor.path[0] ?? 0],
      });
    }

    if (!nextNode) return;
    event.preventDefault();
    const [, path] = nextNode;
    editor.setSelection({
      anchor: getStartPoint(editor, path),
      focus: getStartPoint(editor, path),
    });
  },
});
