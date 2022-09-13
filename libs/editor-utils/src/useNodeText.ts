import { useState } from 'react';
import { MyNode } from '@decipad/editor-types';
import { useEditorChange } from '@decipad/react-contexts';
import { getNodeString } from '@udecode/plate';

export const useNodeText = (node: MyNode): string => {
  const [text, setText] = useState<string>(() => getNodeString(node));
  useEditorChange(
    (newText) => {
      if (newText !== text) {
        setText(newText);
      }
    },
    () => getNodeString(node)
  );

  return text;
};
