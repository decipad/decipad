import { convertCodeSmartRefs, getAboveNodeSafe } from '@decipad/editor-utils';
import { Computer } from '@decipad/computer';
import { createOnCursorChangePluginFactory } from '../../../pluginFactories';
import { isCodeLine } from '../utils/isCodeLine';

export const createCodeLineCursorPlugin = (computer: Computer) => {
  const plugin = createOnCursorChangePluginFactory(
    'MAGIC_NUMBER_CURSOR_PLUGIN',
    (editor, comp) => () => {
      if (!comp) return;

      const codeLine = getAboveNodeSafe(editor, {
        match: isCodeLine,
      });
      if (!codeLine) return;
      convertCodeSmartRefs(editor, codeLine[1], comp);
    },
    computer
  );
  return plugin();
};
