import {
  getNodeChildren,
} from '@udecode/plate';
import { createOnCursorChangePluginFactory } from '../../../pluginFactories';
import { isCodeLine } from '../utils/isCodeLine';
import { getAboveNodeSafe, normalizeSmartRefs } from '@decipad/editor-utils'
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

      let keepGoing = true;
      outer: while (keepGoing) {
        const children = Array.from(getNodeChildren(editor, codeLine[1]));
        for (const lineChild of children) {
          const [lineChildNode, lineChildPath] = lineChild;
          // add or extend smart refs
          if (normalizeSmartRefs(lineChildNode, lineChildPath, editor, computer)) {
            continue outer;
          }
        }
        keepGoing = false;
      }

    },
    computer
  );
  return plugin();
};
