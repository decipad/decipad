import { MyNode } from '@decipad/editor-types';
import { useEditorChange } from '@decipad/react-contexts';
import type { UseEditorChangeOptions } from '@decipad/react-contexts';
import { getNodeString } from '@udecode/plate';

export const useNodeText = (
  node: MyNode,
  options?: UseEditorChangeOptions
): string | undefined => useEditorChange(() => getNodeString(node), options);
