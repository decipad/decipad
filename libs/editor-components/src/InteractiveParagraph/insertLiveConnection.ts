import { Computer } from '@decipad/computer';
import {
  ELEMENT_LIVE_CONNECTION,
  ELEMENT_LIVE_CONNECTION_VARIABLE_NAME,
  ImportElementSource,
  LiveConnectionElement,
  MyEditor,
  ParagraphElement,
} from '@decipad/editor-types';
import { requirePathBelowBlock } from '@decipad/editor-utils';
import { tryImport } from '@decipad/import';
import {
  ELEMENT_PARAGRAPH,
  insertNodes,
  isCollapsed,
  withoutNormalizing,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import { Path } from 'slate';

const nextBlock = (path: Path): Path => {
  const [block, ...rest] = path;
  return [block + 1, ...rest];
};

export const insertLiveConnection = async (
  computer: Computer,
  editor: MyEditor,
  source?: ImportElementSource,
  url?: string
) => {
  const { selection } = editor;
  if (isCollapsed(selection) && selection?.anchor && url) {
    let blockPath = [selection.anchor.path[0]];

    const nextPath = () => {
      blockPath = nextBlock(blockPath);
      return blockPath;
    };

    const imports = await tryImport(computer, new URL(url), source, {
      identifyIslands: true,
    });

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
        const paragraphEl: ParagraphElement = {
          id: nanoid(),
          type: ELEMENT_PARAGRAPH,
          children: [{ text: 'Add your explanation here' }],
        };
        insertNodes(editor, paragraphEl, {
          at: nextPath(),
        });
        insertNodes(editor, liveConnEl, {
          at: nextPath(),
        });
      }
    });
  }
};
