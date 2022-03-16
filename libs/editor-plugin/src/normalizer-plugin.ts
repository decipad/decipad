import { createPluginFactory, WithOverride } from '@udecode/plate';
import { Editor, NodeEntry } from 'slate';

type NormalizerPlugin = (editor: Editor) => (entry: NodeEntry) => boolean;

const withNormalizerOverride = (plugin: NormalizerPlugin): WithOverride => {
  return (editor) => {
    const { normalize } = editor;
    const newNormalize = plugin(editor);
    editor.normalize = (entry: NodeEntry) => {
      if (newNormalize(entry)) {
        return;
      }
      return normalize(entry);
    };
    return editor;
  };
};

export const createNormalizerPluginFactory = ({
  name,
  plugin,
}: {
  name: string;
  plugin: NormalizerPlugin;
}) => {
  return createPluginFactory({
    key: name,
    withOverrides: withNormalizerOverride(plugin),
  });
};
