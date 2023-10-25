import { MyPlatePlugin } from '@decipad/editor-types';
import type { RemoteComputer } from '@decipad/remote-computer';
import { createTablePlugin } from '@decipad/editor-table';

interface EditorPluginsOptions {
  computer: RemoteComputer;
}

export const editorPlugins = ({
  computer,
}: EditorPluginsOptions): MyPlatePlugin[] => [createTablePlugin(computer)];
