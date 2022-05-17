import { dequal } from 'dequal';
import { useState } from 'react';
import { Editor, EditorAboveOptions, Element, Node, NodeEntry } from 'slate';
import { ReactEditor } from 'slate-react';
import { useEditorChange } from '@decipad/react-contexts';
import { findPath } from './findPath';

export const useElementAbove = (
  editor: ReactEditor,
  node: Node,
  options: EditorAboveOptions<Element>
): Element | undefined => {
  const [entry, setEntry] = useState<NodeEntry<Element> | undefined>(() =>
    Editor.above(editor, options)
  );

  useEditorChange(() => {
    const path = findPath(editor, node);
    if (path) {
      const newEntry = Editor.above(editor, { ...options, at: path });
      if (!dequal(newEntry, entry)) {
        setEntry(newEntry);
      }
    }
  });

  return entry && entry[0];
};
