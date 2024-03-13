import {
  AnyElement,
  AvailableSwatchColor,
  UserIconKey,
  userIconKeys,
} from '@decipad/editor-types';
import { useNotebookId } from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { colorSwatches } from '@decipad/ui';
import { useCallback } from 'react';

type UseGeneratedNameProps = {
  element: AnyElement;
  setIcon?: (icon: UserIconKey) => void;
  setColor?: (color: AvailableSwatchColor) => void;
  setLabel: (label: string) => void;
};

type GeneratedName = {
  label: string;
  icon: UserIconKey;
};

export const useGeneratedName = ({
  element,
  setIcon,
  setColor,
  setLabel,
}: UseGeneratedNameProps) => {
  const notebookId = useNotebookId();
  const toast = useToast();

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
      toast.error('Failed to generate a name');
      return;
    }

    const { content } = await response.json();

    try {
      const generated: GeneratedName = JSON.parse(content);
      const { label, icon } = generated;
      setLabel(label);
      if (userIconKeys.includes(icon) && typeof setIcon === 'function') {
        setIcon(icon);
      }

      if (typeof setColor === 'function') {
        // Randomly select a color to make it nicer
        const swatchNames = Object.keys(colorSwatches);

        setColor(
          swatchNames[
            Math.floor(Math.random() * swatchNames.length)
          ] as AvailableSwatchColor
        );
      }
    } catch (e) {
      toast.error('Failed to generate a name');
    }
  }, [notebookId, element.children, setIcon, setColor, setLabel, toast]);

  return { generate };
};
