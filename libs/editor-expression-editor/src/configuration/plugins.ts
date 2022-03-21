import { PlateComponent, ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { createPlugins, PlatePlugin } from '@udecode/plate';
import { createCodeLinePlugin } from '@decipad/editor-plugins';
import { createNormalizeCodeLinePlugin } from '../plugins';
import { EditableExpression } from '../components/EditableExpression';

const pluginList: PlatePlugin[] = [
  createCodeLinePlugin(),
  createNormalizeCodeLinePlugin(),
];
const components: Record<string, PlateComponent> = {
  [ELEMENT_CODE_LINE]: EditableExpression,
};

export const plugins = createPlugins(pluginList, { components });
