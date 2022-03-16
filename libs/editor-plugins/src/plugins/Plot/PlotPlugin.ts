import { ELEMENT_PLOT } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { Plot } from '../../plate-components';

export const createPlotPlugin = createPluginFactory({
  key: 'PLOT_PLUGIN',
  type: ELEMENT_PLOT,
  isElement: true,
  component: Plot,
  isVoid: true,
});
