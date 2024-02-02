import { AnyElement, useMyEditorRef } from '@decipad/editor-types';
import { useNotebookId } from '@decipad/react-contexts';
import {
  findNode,
  insertText,
  isElement,
  nanoid,
  withoutNormalizing,
} from '@udecode/plate-common';
import { useCallback, useEffect, useState } from 'react';

export const useGeneratedName = (element: any) => {
  const [generatedName, setGeneratedName] = useState<string | undefined>(
    undefined
  );

  const [placeholder, setPlaceholder] = useState<string | undefined>(undefined);

  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const elementId = element.id;

  const editor = useMyEditorRef();

  const notebookId = useNotebookId();

  // generate random placeholder string every 100ms

  const generateRandomPlaceholder = () => {
    return nanoid(8);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const newPlaceholder = generateRandomPlaceholder();

      setPlaceholder(newPlaceholder);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const generate = useCallback(async () => {
    const body = {
      currentName: element.children[0].text,
    };
    setIsGenerating(true);

    const response = await fetch(`/api/ai/names/${notebookId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (response.status !== 200) {
      const err = await response.json();

      throw new Error(err.message);
    }

    const message = await response.json();

    setIsGenerating(false);

    setGeneratedName(message.content);
  }, [notebookId, element.children]);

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

  return { generatedName, placeholder, isGenerating, generate, accept };
};
