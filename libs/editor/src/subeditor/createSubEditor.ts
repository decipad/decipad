import {
  MyEditor,
  MyElement,
  MyPlatePlugin,
  PlainText,
} from '@decipad/editor-types';
import { getDefined } from '@decipad/utils';
import {
  createPlateEditor,
  createPlugins,
  findNode,
  getNodeString,
  isElement,
  TOperation,
} from '@udecode/plate';
import { BaseEditor, createEditor, Editor, Range, Transforms } from 'slate';
import {
  pathTranslators,
  translateOperation,
  translateRange,
} from './pathSpaceTranslation';
import { SubEditor, SubEditorEventHandler } from './types';

export function createSubEditor(
  parentEditor: MyEditor,
  childEditorId: string,
  extraPlugins: MyPlatePlugin[] | undefined,
  handleEventAtParent: SubEditorEventHandler
) {
  const [initialChild] = findNodeInParentEditor(parentEditor, childEditorId);

  const childSlateEditor = createEditor();
  childSlateEditor.children = [initialChild];

  const plugins: MyPlatePlugin[] = createPlugins([
    ...(extraPlugins ?? []),
    {
      key: 'copypastahandler',
      handlers: {
        onPaste: (editor) => (event) => {
          const asText = event.clipboardData.getData('text/plain');
          if (asText != null && !asText.includes('\n')) {
            // single-line
            event.preventDefault();
            Transforms.insertText(editor, asText);
          } else {
            // multi-line
            handleEventAtParent({
              type: 'paste',
              event,
            });
          }
        },
      },
    },
  ]);

  const childEditor = createPlateEditor({
    plugins,
    id: childEditorId,
    editor: childSlateEditor as never as MyEditor,
  }) as SubEditor;

  childEditor.undo = () => handleEventAtParent({ type: 'undo' });
  childEditor.redo = () => handleEventAtParent({ type: 'redo' });

  let destroyed = false;

  const parentOnChange = parentEditor.onChange;
  // eslint-disable-next-line no-param-reassign
  parentEditor.onChange = () => {
    if (destroyed || !parentEditorHasNode(parentEditor, childEditorId)) {
      childEditor.destroy();
      return parentOnChange();
    }

    const [childNode, path] = findNodeInParentEditor(
      parentEditor,
      childEditorId
    );

    childEditor.children = [childNode];

    const childRange = Editor.range(parentEditor as BaseEditor, path);

    const intersection =
      parentEditor.selection &&
      Range.intersection(parentEditor.selection, childRange);
    childEditor.selection = translateRange(
      pathTranslators.toChild(path),
      intersection
    );

    const prevIntersection =
      parentEditor.selection &&
      Range.intersection(parentEditor.selection, childRange);
    childEditor.prevSelection = translateRange(
      pathTranslators.toChild(path),
      prevIntersection
    );

    parentOnChange();
  };

  childEditor.apply = (op) => {
    syncOperationToParent(
      op,
      parentEditor,
      childEditor,
      childEditorId,
      handleEventAtParent
    );
  };

  childEditor.destroy = () => {
    destroyed = true; // TODO unsubscribe from onchange
  };

  return childEditor;
}

function findNodeInParentEditor(parentEditor: MyEditor, id: string) {
  const [nodeAtParent, pathAtParent] = getDefined(
    findNode(parentEditor, { at: [], match: { id } }),
    `node with ID ${id} must be guaranteed to exist`
  );

  if (
    !isElement(nodeAtParent) ||
    isElement(nodeAtParent.children[0]) ||
    nodeAtParent.children.length !== 1
  ) {
    throw new Error("SubEditor can only be used for leaf nodes' parents");
  }

  return [
    nodeAtParent as MyElement & { children: [PlainText] },
    pathAtParent,
  ] as const;
}

function parentEditorHasNode(parentEditor: MyEditor, id: string) {
  return findNode(parentEditor, { at: [], match: { id } }) != null;
}

function syncOperationToParent(
  op: TOperation,
  parentEditor: MyEditor,
  childEditor: MyEditor,
  childEditorId: string,
  handleEventAtParent: SubEditorEventHandler
): TOperation {
  const [, pathAtParent] = findNodeInParentEditor(parentEditor, childEditorId);

  const translatePath = pathTranslators.toParent(pathAtParent);

  switch (op.type) {
    case 'set_selection': {
      // TODO what do?
      parentEditor.apply(translateOperation(translatePath, op));
      return op;
    }
    case 'insert_text':
    case 'remove_text': {
      // translate path to parent path
      parentEditor.apply(translateOperation(translatePath, op));
      return op;
    }
    case 'insert_node': {
      const noNode: TOperation = {
        type: 'insert_text',
        offset: 0,
        path: op.path,
        text: getNodeString(op.node),
      };
      parentEditor.apply({
        ...noNode,
        path: [...pathAtParent, 0],
      });
      return noNode;
    }
    case 'split_node': {
      handleEventAtParent(op);
      return op;
    }
    default: {
      throw new Error(`unknown operation type ${op.type}`);
    }
  }
}
