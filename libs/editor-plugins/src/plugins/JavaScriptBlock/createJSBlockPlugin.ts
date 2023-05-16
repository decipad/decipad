import { createTPluginFactory, ELEMENT_JS_BLOCK } from '@decipad/editor-types';
import { JavaScriptBlock } from '@decipad/editor-components';

export const createJSBlockPlugin = createTPluginFactory({
  key: ELEMENT_JS_BLOCK,
  isElement: true,
  isVoid: true,
  component: JavaScriptBlock,
});
