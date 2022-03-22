// import { createSyntaxErrorHighlightPlugin } from '@decipad/editor-plugins';
import { useComputer } from '@decipad/react-contexts';
import { createPlugins, PlatePlugin } from '@udecode/plate';
import { useMemo } from 'react';
import { createCursorsPlugin } from './cursorsPlugin';
import { createUpdateComputerPlugin } from './updateComputerPlugin';

export const useLanguagePlugin = (): PlatePlugin => {
  const computer = useComputer();

  return {
    key: 'USE_LANGUAGE_PLUGIN',
    plugins: useMemo(
      () =>
        createPlugins([
          // other plugins:
          createCursorsPlugin(computer),
          // createSyntaxErrorHighlightPlugin(computer),
          createUpdateComputerPlugin(computer),
        ]),
      [computer]
    ),
  };
};
