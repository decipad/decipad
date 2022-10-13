import { Computer } from '@decipad/computer';
import { createTPluginFactory, ELEMENT_SMART_REF } from '@decipad/editor-types';
import { SmartRef } from './components/SmartRef';
//import { createSmartRefKeysPlugin } from './plugins/createSmartRefKeysPlugin';

export const createSmartRefPlugin = (computer: Computer) => {
  const plugin = createTPluginFactory({
    key: ELEMENT_SMART_REF,
    type: ELEMENT_SMART_REF,
    isInline: true,
    isVoid: true,
    isElement: true,
    component: SmartRef,
    plugins: [], //createSmartRefKeysPlugin(computer)()],
  });
  return plugin();
};
