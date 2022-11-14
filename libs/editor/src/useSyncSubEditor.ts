import { MyDescendant, MyEditor, MyElement, PlainText } from '@decipad/editor-types';
import { getDefined } from '@decipad/utils';
import { findNode, getNodeString, isElement, TOperation } from '@udecode/plate';
import { useEffect, useState } from 'react';
import { Path } from 'slate';

const CREATED_BY_PARENT_SYNC = Symbol('already syncing this node');

type Operation = TOperation<MyDescendant>;
export function useSyncSubEditor(
  parentEditor: MyEditor,
  childEditor: MyEditor,
  childEditorId: string,
) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let syncOngoing = true; // set to FALSE to stop sync (TODO proper sync event listening)

    const parentApply = parentEditor.apply;
    parentEditor.apply = (op) => {
      if (syncOngoing && !(CREATED_BY_PARENT_SYNC in op)) {
        syncOperationToChild(op, parentEditor, childEditor, childEditorId);
      }
      return parentApply(op);
    };

    const childApply = childEditor.apply;
    childEditor.apply = (op) => {
      console.log('child op', op)

      if (syncOngoing && !(CREATED_BY_PARENT_SYNC in op)) {
        syncOperationToParent(op, parentEditor, childEditor, childEditorId);
      }
      return childApply(op);
    };

    const [initialChild] = findNodeInParentEditor(parentEditor, childEditorId)
    childEditor.apply({
      type: 'insert_node',
      path: [0],
      node: {
        type: 'p',
        id: childEditorId,
        children: [{ text: getNodeString(initialChild) }]
      },
      [CREATED_BY_PARENT_SYNC]: true
    })

    setReady(true);

    return () => {
      syncOngoing = false;
      setReady(false);
    };
  },
    // Ignoring changes to initialText as it only applies once
    [childEditorId, parentEditor, childEditor]);

  return ready;
}

function findNodeInParentEditor(parentEditor: MyEditor, id: string) {
  const [nodeAtParent, pathAtParent] = getDefined(
    findNode(parentEditor, {
      at: [], // `at` defaults to editor.selection. Why would you do this to me?
      match: { id }
    }),
    `node with ID ${id} must be guaranteed to exist`
  );

  if (
    !isElement(nodeAtParent) ||
    isElement(nodeAtParent.children[0]) ||
    nodeAtParent.children.length !== 1
  ) {
    throw new Error("SubEditor can only be used for leaf nodes' parents");
  }

  return [nodeAtParent as MyElement & { children: [PlainText] }, pathAtParent] as const;
}

function syncOperationToParent(
  op: Operation,
  parentEditor: MyEditor,
  childEditor: MyEditor,
  childEditorId: string
) {
  const [nodeAtParent, pathAtParent] = findNodeInParentEditor(
    parentEditor,
    childEditorId
  );

  switch (op.type) {
    case 'set_selection': {
      // TODO unfocus parent editor?
      return;
    }
    case 'remove_text': {
      // translate path to parent path
      parentEditor.apply({
        ...op,
        path: [...pathAtParent, 0],
        [CREATED_BY_PARENT_SYNC]: true,
      } as Operation);

      return;
    }
    case 'insert_text': {
      // translate path to parent path
      parentEditor.apply({
        ...op,
        path: [...pathAtParent, 0],
        [CREATED_BY_PARENT_SYNC]: true,
      } as Operation);

      return;
    }
    default: {
      throw new Error('unknown operation type ' + op.type);
    }
  }
}

function syncOperationToChild(
  op: Operation,
  parentEditor: MyEditor,
  childEditor: MyEditor,
  childEditorId: string
) {
  if (op.type === 'set_selection') {
    return // TODO do we need to do anything?
  }

  const [nodeAtParent, pathAtParent] = findNodeInParentEditor(
    parentEditor,
    childEditorId
  );
  if (!Path.equals(op.path, [...pathAtParent, 0])) {
    return // This pertains to some other element
  }

  switch (op.type) {
    default: {
      throw new Error('unknown operation type ' + op.type);
    }
  }
}
