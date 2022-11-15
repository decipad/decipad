import { MyEditor, MyElement, MyValue, PlainText } from '@decipad/editor-types';
import { getDefined } from '@decipad/utils';
import {
  createPlateEditor,
  findNode,
  getNodeString,
  isElement,
  TOperation,
} from '@udecode/plate';
import { BaseEditor, createEditor, Editor, Range } from 'slate';
import {
  pathTranslators,
  translateOperation,
  translateRange,
} from './subeditor/pathSpaceTranslation';

const createdByParentSync = new WeakSet<TOperation>();
/** Sync to another editor without an infinite loop */
const loopFreeApply = (editor: MyEditor, op: TOperation) => {
  createdByParentSync.add(op);
  editor.apply(op);
};

export function createSubEditor(
  parentEditor: MyEditor,
  childEditorId: string,
  options: Parameters<typeof createPlateEditor<MyValue>>[0]
) {
  const [initialChild] = findNodeInParentEditor(parentEditor, childEditorId);

  const childSlateEditor = createEditor();
  childSlateEditor.children = [initialChild];

  const childEditor = createPlateEditor({
    ...options,
    id: childEditorId,
    editor: childSlateEditor as never as MyEditor,
  });

  const parentOnChange = parentEditor.onChange;
  // eslint-disable-next-line no-param-reassign
  parentEditor.onChange = () => {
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
    syncOperationToParent(op, parentEditor, childEditor, childEditorId);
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

function syncOperationToParent(
  op: TOperation,
  parentEditor: MyEditor,
  childEditor: MyEditor,
  childEditorId: string
): TOperation {
  const [, pathAtParent] = findNodeInParentEditor(parentEditor, childEditorId);

  const translatePath = pathTranslators.toParent(pathAtParent);

  switch (op.type) {
    case 'set_selection': {
      // TODO what do?
      loopFreeApply(parentEditor, translateOperation(op, translatePath));
      return op;
    }
    case 'insert_text':
    case 'remove_text': {
      // translate path to parent path
      loopFreeApply(parentEditor, translateOperation(op, translatePath));
      return op;
    }
    case 'insert_node': {
      const noNode: TOperation = {
        type: 'insert_text',
        offset: 0,
        path: op.path,
        text: getNodeString(op.node),
      };
      loopFreeApply(parentEditor, {
        ...noNode,
        path: [...pathAtParent, 0],
      });
      return noNode;
    }
    default: {
      throw new Error(`unknown operation type ${op.type}`);
    }
  }
}
