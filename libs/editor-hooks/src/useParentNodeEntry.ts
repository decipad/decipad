import { useCallback } from 'react';
import { MyNode, useTEditorRef } from '@decipad/editor-types';
import { useEditorChangeState } from '@decipad/react-contexts';
import { TNodeEntry, getParentNode } from '@udecode/plate';
import { useNodePath } from './useNodePath';

export const useParentNodeEntry = <TRNode extends MyNode = MyNode>(
  node: MyNode
): TNodeEntry<TRNode> | undefined => {
  const path = useNodePath(node);
  const editor = useTEditorRef();

  const getParent = useCallback(
    (): TNodeEntry<TRNode> | undefined =>
      path && (getParentNode(editor, path) as TNodeEntry<TRNode> | undefined),
    [editor, path]
  );

  return useEditorChangeState(getParent, getParent());
};
