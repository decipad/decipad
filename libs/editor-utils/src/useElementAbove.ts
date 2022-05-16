import { dequal } from 'dequal';
import { useEffect, useState } from 'react';
import { Editor, EditorAboveOptions, Element, NodeEntry } from 'slate';

export const useElementAbove = (
  editor: Editor,
  options: EditorAboveOptions<Element>
): Element | undefined => {
  const [entry, setEntry] = useState<NodeEntry<Element> | undefined>(() =>
    Editor.above(editor, options)
  );

  useEffect(() => {
    const { onChange } = editor;
    // eslint-disable-next-line no-param-reassign
    editor.onChange = () => {
      const newEntry = Editor.above(editor, options);
      if (!dequal(newEntry, entry)) {
        setEntry(newEntry);
      }
      onChange();
    };

    return () => {
      // eslint-disable-next-line no-param-reassign
      editor.onChange = onChange;
    };
  }, [editor, entry, options]);

  return entry && entry[0];
};
