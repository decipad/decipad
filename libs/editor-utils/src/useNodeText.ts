import { MyNode } from '@decipad/editor-types';
import {
  useEditorChange,
  UseEditorChangeOptions,
} from '@decipad/react-contexts';
import { getNodeString } from '@udecode/plate';
import { useCallback, useState } from 'react';

export const useNodeText = (
  node: MyNode,
  options?: UseEditorChangeOptions
): string | undefined => {
  const [text, setText] = useState<string | undefined>(() =>
    getNodeString(node)
  );
  useEditorChange(
    setText,
    useCallback(() => getNodeString(node), [node]),
    options
  );

  return text;
};
