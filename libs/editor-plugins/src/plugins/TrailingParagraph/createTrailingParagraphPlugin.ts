import { ELEMENT_PARAGRAPH } from '@decipad/editor-types';
import {
  createPluginFactory,
  getLastNodeByLevel,
  getNodeString,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import { Path } from 'slate';
import { createInsertElements } from '@decipad/editor-ops';
import { captureException } from '@sentry/browser';

export const createTrailingParagraphPlugin = createPluginFactory({
  key: 'PLUGIN_TRAILING_PARAGRAPH',
  withOverrides: (editor) => {
    const insertElements = createInsertElements(
      'createTrailingParagraphPlugin'
    );

    const { normalizeNode } = editor;
    // eslint-disable-next-line no-param-reassign
    editor.normalizeNode = ([currentNode, currentPath]) => {
      try {
        if (!currentPath.length) {
          const lastChild = getLastNodeByLevel(editor, 0);

          const lastChildNode = lastChild?.[0];

          if (
            !lastChildNode ||
            lastChildNode.type !== ELEMENT_PARAGRAPH ||
            getNodeString(lastChildNode)
          ) {
            const at = lastChild ? Path.next(lastChild[1]) : [0];

            insertElements(
              editor,
              {
                type: ELEMENT_PARAGRAPH,
                id: nanoid(),
                children: [{ text: '' }],
              },
              { at }
            );
            return;
          }
        }
      } catch (err) {
        console.error(err);
        captureException(err);
      }

      return normalizeNode([currentNode, currentPath]);
    };

    return editor;
  },
});
