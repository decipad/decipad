import { ELEMENT_POWER_TABLE } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { PowerTable } from '../components';

export const createPowerTablePlugin = createPluginFactory({
  key: ELEMENT_POWER_TABLE,
  isElement: true,
  component: PowerTable,
});
