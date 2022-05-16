import { dequal } from 'dequal';
import { useEffect, useState } from 'react';
import { Node, Path } from 'slate';
import { ReactEditor } from 'slate-react';
import { findPath } from './findPath';

export const usePath = (editor: ReactEditor, node: Node): Path | undefined => {
  const [path, setPath] = useState<Path | undefined>();
  useEffect(() => {
    const { onChange } = editor;
    // eslint-disable-next-line no-param-reassign
    editor.onChange = () => {
      const newPath = findPath(editor, node);
      if (!dequal(newPath, path)) {
        setPath(path);
      }
      onChange();
    };

    return () => {
      // eslint-disable-next-line no-param-reassign
      editor.onChange = onChange;
    };
  }, [editor, node, path]);

  return path;
};
