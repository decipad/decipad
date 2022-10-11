import { MyNode, useTEditorRef } from '@decipad/editor-types';
import { useEditorSelector } from '@decipad/react-contexts';
import { findNodePath } from '@udecode/plate';
import { MutableRefObject } from 'react';
import { Path } from 'slate';
import { resolveNode } from './resolveNode';

export const useNodePath = <T extends MyNode>(
  node?: T | MutableRefObject<T>
): Path | undefined => {
  const editor = useTEditorRef();
  return useEditorSelector(
    () => node && findNodePath(editor, resolveNode(node))
  );
};
