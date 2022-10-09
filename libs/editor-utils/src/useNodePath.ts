import { MyElement } from '@decipad/editor-types';
import { useBlockSelector } from '@decipad/react-contexts';
import { Path } from 'slate';

export const useNodePath = (node: MyElement): Path | undefined =>
  useBlockSelector(node, (_, path) => path);
