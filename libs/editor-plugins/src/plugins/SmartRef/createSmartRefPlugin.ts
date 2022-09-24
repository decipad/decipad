import { createTPluginFactory, ELEMENT_SMART_REF } from '@decipad/editor-types';
import { SmartRef } from './components/SmartRef';
import { createSmartRefsCursorPlugin } from './plugins';
import { createSmartRefCursorKeysPlugin } from './plugins/createSmartRefCursorKeysPlugin';
import { withSmartRefOverrides } from './withSmartRefOverrides';

export const createSmartRefPlugin = createTPluginFactory({
  key: ELEMENT_SMART_REF,
  type: ELEMENT_SMART_REF,
  isInline: true,
  isVoid: true,
  isElement: true,
  withOverrides: withSmartRefOverrides,
  component: SmartRef,
  plugins: [createSmartRefsCursorPlugin(), createSmartRefCursorKeysPlugin()],
});
