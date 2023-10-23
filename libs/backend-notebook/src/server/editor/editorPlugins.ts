import {
  createTRootAutoformatPlugin,
  type RootPlatePlugin,
} from '@decipad/editor-types';
import { autoformatTextBlockRules } from '@decipad/editor-config';
import type { RemoteComputer } from '@decipad/remote-computer';
import { createTablePlugin } from '@decipad/editor-table';

interface EditorPluginsOptions {
  computer: RemoteComputer;
}

export const editorPlugins = ({
  computer,
}: EditorPluginsOptions): RootPlatePlugin[] => [
  createTRootAutoformatPlugin({
    options: { rules: autoformatTextBlockRules() },
  }),
  createTablePlugin(computer),
];
