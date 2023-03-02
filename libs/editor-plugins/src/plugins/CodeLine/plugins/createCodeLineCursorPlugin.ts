import { createOnCursorChangePluginFactory } from '../../../pluginFactories';
import { isCodeLine } from '../utils/isCodeLine';
import { convertCodeSmartRefs, getAboveNodeSafe } from '@decipad/editor-utils'
import { Computer } from '@decipad/computer';

export const createCodeLineCursorPlugin = (computer: Computer) => {
  const plugin = createOnCursorChangePluginFactory(
    'MAGIC_NUMBER_CURSOR_PLUGIN',
    (editor, computer) => () => {
      if (!computer) return;

      const codeLine = getAboveNodeSafe(editor, {
        match: isCodeLine,
      });
      if (!codeLine) return;
      convertCodeSmartRefs(editor, codeLine[1], computer);
    },
    computer
  );
  return plugin();
};
