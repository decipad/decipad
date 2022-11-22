import { createTPluginFactory, MyEditor } from '@decipad/editor-types';

interface CreateOverrideApplyPluginFactoryProps {
  name: string;
  plugin: (editor: MyEditor, oldApply: MyEditor['apply']) => MyEditor['apply'];
}

export const createOverrideApplyPluginFactory = ({
  name,
  plugin,
}: CreateOverrideApplyPluginFactoryProps) =>
  createTPluginFactory({
    key: name,
    withOverrides: (editor) => {
      const { apply, removeNodes } = editor;
      const overrideApply = plugin(editor, apply);
      // eslint-disable-next-line no-param-reassign
      editor.apply = (op) => overrideApply(op);

      // @ts-ignore
      // eslint-disable-next-line no-param-reassign
      editor.removeNodes = (...args) => {
        // console.log('remvoeNodes');

        // @ts-ignore
        return removeNodes(...args);
      };
      return editor;
    },
  });
