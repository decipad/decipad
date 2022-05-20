import { ELEMENT_POWER_TABLE, ELEMENT_POWER_TH } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { PowerTable, PowerTableColumnHeader } from '../components';

export const createPowerTablePlugin = createPluginFactory({
  key: ELEMENT_POWER_TABLE,
  isElement: true,
  isVoid: true,
  component: PowerTable,
  plugins: [
    {
      key: ELEMENT_POWER_TH,
      isElement: true,
      isVoid: true,
      component: PowerTableColumnHeader,
    },
  ],
});
