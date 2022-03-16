import { ELEMENT_CODE_BLOCK } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { CodeBlock } from '../../plate-components';

export const createCodeBlockPlugin = createPluginFactory({
  key: ELEMENT_CODE_BLOCK,
  type: ELEMENT_CODE_BLOCK,
  isElement: true,
  component: CodeBlock,
});
