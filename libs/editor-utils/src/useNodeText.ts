import { MyElement } from '@decipad/editor-types';
import { UseEditorChangeOptions } from '@decipad/react-contexts';
import { getNodeString } from '@udecode/plate';
import { useBlockSelector } from './useBlockSelector';

export const useNodeText = (
  node: MyElement,
  options?: UseEditorChangeOptions
): string | undefined => useBlockSelector(node, getNodeString, options);
