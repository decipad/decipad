import { MyNode, useTEditorRef } from '@decipad/editor-types';
import { useEditorChange } from '@decipad/react-contexts';
import { findNodePath } from '@udecode/plate';
import { dequal } from 'dequal';
import { useState } from 'react';
import { Path } from 'slate';

export const useNodePath = (node: MyNode): Path | undefined => {
  const editor = useTEditorRef();
  const [path, setPath] = useState<Path | undefined>(() =>
    findNodePath(editor, node)
  );
  useEditorChange(setPath, () => {
    const newPath = findNodePath(editor, node);
    if (!dequal(newPath, path)) {
      return newPath;
    }
    return undefined;
  });

  return path;
};
