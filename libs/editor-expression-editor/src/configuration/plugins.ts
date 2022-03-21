import { createPlugins, PlatePlugin } from '@udecode/plate';
import {
  createNormalizeCodeLinePlugin,
  createRenderCodeLineLeavesPlugin,
} from '../plugins';

const pluginList: PlatePlugin[] = [
  createNormalizeCodeLinePlugin(),
  createRenderCodeLineLeavesPlugin(),
];

export const plugins = createPlugins(pluginList);
