import { Computer } from '@decipad/computer';
import {
  ELEMENT_LIVE_CONNECTION,
  ELEMENT_LIVE_CONNECTION_VARIABLE_NAME,
  ImportElementSource,
  LiveConnectionElement,
  MyEditor,
} from '@decipad/editor-types';
import { requirePathBelowBlock } from '@decipad/editor-utils';
import { tryImport } from '@decipad/import';
import { insertNodes, isCollapsed, withoutNormalizing } from '@udecode/plate';
import { nanoid } from 'nanoid';

export const insertLiveConnection = async (
  computer: Computer,
  editor: MyEditor,
  source?: ImportElementSource,
  url?: string
) => {
  const { selection } = editor;
  if (isCollapsed(selection) && selection?.anchor && url) {
    const imports = await tryImport(computer, new URL(url), source, {
      identifyIslands: true,
    });
    console.log('IMPORTS:', imports);

    const insertAt = requirePathBelowBlock(editor, selection.anchor.path);

    withoutNormalizing(editor, () => {
      for (const imp of imports) {
        const liveConnEl: LiveConnectionElement = {
          id: nanoid(),
          type: ELEMENT_LIVE_CONNECTION,
          url: imp.meta?.sourceUrl?.toString() ?? url,
          source,
          isFirstRowHeaderRow: false,
          columnTypeCoercions: [],
          children: [
            {
              id: nanoid(),
              type: ELEMENT_LIVE_CONNECTION_VARIABLE_NAME,
              children: [{ text: '' }],
            },
          ],
        };
        insertNodes(editor, liveConnEl, {
          at: insertAt,
        });
      }
    });
  }
};
