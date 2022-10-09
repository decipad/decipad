import { MyElement } from '@decipad/editor-types';
import { Path } from 'slate';
import { useBlockSelector } from './useBlockSelector';

export const useNodePath = (node: MyElement): Path | undefined =>
  useBlockSelector(node, (_, path) => path);
