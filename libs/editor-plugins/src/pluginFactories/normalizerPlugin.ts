import { createPluginFactory, WithOverride } from '@udecode/plate';
import { Editor, NodeEntry } from 'slate';

type NormalizerPlugin = (editor: Editor) => (entry: NodeEntry) => boolean;

const withNormalizerOverride = (plugin: NormalizerPlugin): WithOverride => {
  return (editor) => {
    const { normalize } = editor;
    const newNormalize = plugin(editor);
    // eslint-disable-next-line no-param-reassign
    editor.normalize = (entry: NodeEntry) => {
      if (newNormalize(entry)) {
        return;
      }
      return normalize(entry);
    };
    return editor;
  };
};

interface NormalizerPluginProps {
  name: string;
  plugin: NormalizerPlugin;
}

export const createNormalizerPluginFactory = ({
  name,
  plugin,
}: NormalizerPluginProps): ReturnType<typeof createPluginFactory> =>
  createPluginFactory({
    key: name,
    withOverrides: withNormalizerOverride(plugin),
  });
