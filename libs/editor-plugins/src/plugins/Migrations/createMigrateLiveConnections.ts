import type { MyEditor, MyNodeEntry } from '@decipad/editor-types';
import {
  ELEMENT_H2,
  ELEMENT_LIVE_CONNECTION,
  ELEMENT_PARAGRAPH,
} from '@decipad/editor-types';
import {
  getNodeString,
  insertNodes,
  isElement,
  removeNodes,
  setNodes,
} from '@udecode/plate-common';
import type { NormalizerReturnValue } from '@decipad/editor-plugin-factories';
import { createNormalizerPluginFactory } from '@decipad/editor-plugin-factories';

export const createMigrateLiveConnections = createNormalizerPluginFactory({
  name: 'MIGRATE_LIVE_CONNECTIONS',
  elementType: ELEMENT_LIVE_CONNECTION as any,
  plugin:
    (editor: MyEditor) =>
    (entry: MyNodeEntry): NormalizerReturnValue => {
      const [node, path] = entry;

      if (!isElement(node)) return false;
      if (node.type !== (ELEMENT_LIVE_CONNECTION as any)) return false;

      return () => {
        removeNodes(editor, { at: path });
        insertNodes(editor, {
          type: ELEMENT_PARAGRAPH,
          children: [
            {
              text: `Deprecated Live Conection: with name "${getNodeString(
                node.children[0]
              )}" and URL "${
                node.url
              }". Please contact support, we'll fix this for you.`,
            },
          ],
        });
        setNodes(editor, { type: ELEMENT_H2 }, { at: path });
      };
    },
});
