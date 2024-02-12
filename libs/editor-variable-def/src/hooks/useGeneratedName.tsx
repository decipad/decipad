import {
  AnyElement,
  AvailableSwatchColor,
  UserIconKey,
} from '@decipad/editor-types';
import { useNotebookId } from '@decipad/react-contexts';
import { useCallback } from 'react';

type UseGeneratedNameProps = {
  element: AnyElement;
  setIcon: (icon: UserIconKey) => void;
  setColor: (color: AvailableSwatchColor) => void;
  setLabel: (label: string) => void;
};

export const useGeneratedName = ({
  element,
  setIcon,
  setColor,
  setLabel,
}: UseGeneratedNameProps) => {
  const notebookId = useNotebookId();

  const generate = useCallback(async () => {
    const body = {
      currentName: element.children[0].text,
    };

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

    setLabel(message.content);
  }, [notebookId, element.children, setLabel]);

  return { generate };
};
