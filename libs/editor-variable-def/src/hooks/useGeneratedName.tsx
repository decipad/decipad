import { AnyElement, useMyEditorRef } from '@decipad/editor-types';
import { useNotebookId } from '@decipad/react-contexts';
import {
  findNode,
  insertText,
  isElement,
  withoutNormalizing,
} from '@udecode/plate-common';
import { useCallback, useState } from 'react';

export const useGeneratedName = (elementId: string) => {
  const [generatedName, setGeneratedName] = useState<string | undefined>(
    undefined
  );

  const editor = useMyEditorRef();

  const notebookId = useNotebookId();

  const generate = useCallback(() => {
    // name is a random string
    const name = Math.random().toString(36).substring(7);

    setGeneratedName(name);
    return name;
  }, []);

  const accept = useCallback(() => {
    const entry = findNode<AnyElement>(editor, {
      match: { id: elementId },
      block: false,
    });
    if (!entry) {
      console.error(`node with id ${elementId} not found`);
      return;
    }
    const [node, path] = entry;
    if (!isElement(node)) {
      console.error(`node with id ${elementId} is not an element`);
      return;
    }
    withoutNormalizing(editor, () => {
      insertText(editor, generatedName ?? 'Unknown name', { at: path });
      setGeneratedName(undefined);
    });
  }, [editor, elementId, generatedName]);

  return { generatedName, generate, accept };
};
