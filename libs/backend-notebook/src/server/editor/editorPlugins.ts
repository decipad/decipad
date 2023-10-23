import { once } from 'ramda';
import {
  createTRootAutoformatPlugin,
  type RootPlatePlugin,
} from '@decipad/editor-types';
import { autoformatTextBlockRules } from '@decipad/editor-config';

export const editorPlugins = once((): RootPlatePlugin[] => [
  createTRootAutoformatPlugin({
    options: { rules: autoformatTextBlockRules() },
  }),
]);
