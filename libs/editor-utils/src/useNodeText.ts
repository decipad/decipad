import { useState, MutableRefObject } from 'react';
import { AnyElement } from '@decipad/editor-types';
import {
  useEditorChange,
  UseEditorChangeOptions,
} from '@decipad/react-contexts';
import { getNodeString } from '@udecode/plate';
import { dequal } from 'dequal';
import { resolveNode } from './resolveNode';

export const useNodeText = <T extends AnyElement>(
  node: T | MutableRefObject<T>,
  options?: UseEditorChangeOptions
): string | undefined => {
  const [text, setText] = useState<string | undefined>(() =>
    getNodeString(resolveNode(node))
  );
  useEditorChange(
    (newText) => {
      if (!dequal(text, newText)) {
        setText(newText);
      }
    },
    () => getNodeString(resolveNode(node)),
    options
  );

  return text;
};
