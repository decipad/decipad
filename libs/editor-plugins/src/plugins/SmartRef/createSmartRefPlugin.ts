import { createTPluginFactory, ELEMENT_SMART_REF } from '@decipad/editor-types';
import { SmartRef } from './components/SmartRef';
import { createSmartRefsCursorPlugin } from './plugins';
import { createSmartRefKeysPlugin } from './plugins/createSmartRefKeysPlugin';

export const createSmartRefPlugin = createTPluginFactory({
  key: ELEMENT_SMART_REF,
  type: ELEMENT_SMART_REF,
  isInline: true,
  isVoid: true,
  isElement: true,
  component: SmartRef,
  plugins: [createSmartRefsCursorPlugin(), createSmartRefKeysPlugin()],
});
