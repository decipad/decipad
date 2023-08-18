import {
  createTPluginFactory,
  ELEMENT_JS_CODE_BLOCK,
} from '@decipad/editor-types';
import { JSCodeBlock } from '@decipad/editor-components';

export const createJSCodeBlockPlugin = createTPluginFactory({
  key: ELEMENT_JS_CODE_BLOCK,
  isElement: true,
  component: JSCodeBlock,
});
