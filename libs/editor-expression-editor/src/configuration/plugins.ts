import { PlateComponent, ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { createPlugins, PlatePlugin } from '@udecode/plate';
import { createCodeLinePlugin } from '@decipad/editor-plugins';
import { CodeLine } from '@decipad/editor-components';
import { createNormalizeCodeLinePlugin } from '../plugins';

const pluginList: PlatePlugin[] = [
  createCodeLinePlugin(),
  createNormalizeCodeLinePlugin(),
];
const components: Record<string, PlateComponent> = {
  [ELEMENT_CODE_LINE]: CodeLine,
};

export const plugins = createPlugins(pluginList, { components });
