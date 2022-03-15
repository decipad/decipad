import { createPluginFactory, KeyboardHandler } from '@udecode/plate';

type OnKeyDownFactoryArgs = {
  name: string;
  plugin: KeyboardHandler;
};

export const createOnKeyDownPluginFactory = ({
  name,
  plugin,
}: OnKeyDownFactoryArgs): ReturnType<typeof createPluginFactory> =>
  createPluginFactory({
    key: name,
    handlers: {
      onKeyDown: plugin,
    },
  });
