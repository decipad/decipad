import { MyEditor, MyElement, MyValue, PlainText } from '@decipad/editor-types';
import { getDefined } from '@decipad/utils';
import {
  createPlateEditor,
  findNode,
  getNodeString,
  isElement,
  TOperation,
} from '@udecode/plate';
import {
  BaseRange,
  createEditor,
  Editor,
  Path,
  Range,
  SetSelectionOperation,
} from 'slate';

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
  if (!isEditorSupportingSubEditor(parentEditor)) {
    throw new Error('editor does not support subeditors');
  }

  const [initialChild] = findNodeInParentEditor(parentEditor, childEditorId);

  const childSlateEditor = createEditor();
  childSlateEditor.children = [initialChild];

  const childEditor = createPlateEditor({
    ...options,
    id: childEditorId,
    editor: childSlateEditor as never as MyEditor,
  });

  const parentOnChange = parentEditor.onChange;
  parentEditor.onChange = () => {
    const [childNode, path] = findNodeInParentEditor(
      parentEditor,
      childEditorId
    );
    const childRange = {
      anchor: {
        path: [...path, 0],
        offset: 0,
      },
      focus: {
        path: [...path, 0],
        offset: getNodeString(childNode).length - 1,
      },
    };
    childEditor.children = [childNode];
    childEditor.selection =
      parentEditor.selection &&
      Range.includes(childRange, parentEditor.selection?.anchor) &&
      Range.includes(childRange, parentEditor.selection?.focus)
        ? {
            anchor: {
              ...parentEditor.selection.anchor,
              path: [0, 0],
            },
            focus: {
              ...parentEditor.selection.focus,
              path: [0, 0],
            },
          }
        : null;

    parentOnChange();
  };

  const childApply = childEditor.apply;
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
  const [nodeAtParent, pathAtParent] = findNodeInParentEditor(
    parentEditor,
    childEditorId
  );

  switch (op.type) {
    case 'set_selection': {
      // TODO what do?
      loopFreeApply(parentEditor, {
        ...op,
        properties: {
          anchor: {
            ...op.properties?.anchor,
            path: [...pathAtParent, 0],
          },
          focus: {
            ...op.properties?.focus,
            path: [...pathAtParent, 0],
          },
        },
        newProperties: {
          anchor: {
            ...op.newProperties?.anchor,
            path: [...pathAtParent, 0],
          },
          focus: {
            ...op.newProperties?.focus,
            path: [...pathAtParent, 0],
          },
        },
      });
      return op;
    }
    case 'insert_text':
    case 'remove_text': {
      // translate path to parent path
      loopFreeApply(parentEditor, {
        ...op,
        path: [...pathAtParent, 0],
      });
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

function syncOperationToChild(
  op: TOperation,
  parentEditor: MyEditor,
  childEditor: MyEditor,
  childEditorId: string
): TOperation {
  const [nodeAtParent, pathAtParent] = findNodeInParentEditor(
    parentEditor,
    childEditorId
  );

  const toChildPath = (
    props: Partial<BaseRange> | null
  ): Partial<BaseRange> | null => {
    if (!props) return props;

    return Object.fromEntries(
      Object.entries(props).map(([prop, point]) => [
        prop,
        point && { ...point, path: [0, 0] },
      ])
    );
  };

  if (op.type === 'set_selection') {
    console.log('child op', op);
    const oldSelection: Range | undefined = op.properties?.anchor &&
      parentEditor.selection?.anchor &&
      op.properties?.focus &&
      parentEditor.selection?.focus && {
        anchor: op.properties?.anchor ?? parentEditor.selection?.anchor,
        focus: op.properties?.focus ?? parentEditor.selection?.focus,
      };
    const newSelection: Range | undefined = op.newProperties?.anchor &&
      parentEditor.selection?.anchor &&
      op.newProperties?.focus &&
      parentEditor.selection?.focus && {
        anchor: op.newProperties?.anchor ?? parentEditor.selection?.anchor,
        focus: op.newProperties?.focus ?? parentEditor.selection?.focus,
      };

    const selectingSame = (range: Range | undefined) =>
      range &&
      ((Path.equals(range.anchor.path, [...pathAtParent, 0]) &&
        Path.equals(range.focus.path, [...pathAtParent, 0])) ||
        (Path.equals(range.anchor.path, [...pathAtParent]) &&
          Path.equals(range.focus.path, [...pathAtParent])));

    const oldPathSelected = oldSelection && selectingSame(oldSelection);
    const newPathSelected = newSelection && selectingSame(newSelection);

    if (newPathSelected) {
      // Gained or changed selection
      loopFreeApply(childEditor, {
        ...op,
        properties: toChildPath(op.properties),
        newProperties: toChildPath(op.newProperties),
      } as SetSelectionOperation);

      return op;
    }
    if (oldPathSelected && !newPathSelected) {
      // Lost selection

      loopFreeApply(childEditor, {
        ...op,
        properties: toChildPath(op.properties),
        newProperties: null,
      } as SetSelectionOperation);

      return op;
    }
    return op;
  }

  console.log('child op', op);
  if (!Path.equals(op.path, [...pathAtParent, 0])) {
    return op; // This pertains to some other element
  }

  switch (op.type) {
    case 'insert_text':
    case 'remove_text': {
      loopFreeApply(childEditor, {
        ...op,
        path: [0, 0],
      });
      return op;
    }
    default: {
      throw new Error(`unknown operation type ${op.type}`);
    }
  }
}

export type EditorSupportingSubEditor = MyEditor & {
  lastApply: (op: TOperation) => void;
};
export function isEditorSupportingSubEditor(
  editor: MyEditor
): editor is EditorSupportingSubEditor {
  return 'lastApply' in editor && typeof editor.lastApply === 'function';
}
