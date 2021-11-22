import { createPluginFactory, PlateEditor } from '@udecode/plate-core';
import { moveSelectionByOffset } from './moveSelectionByOffset';
import { isSelectionInMentionInput } from './queries';
import { MentionVarnamePlugin } from './types';
import { withMention } from './withMention';
import {
  ELEMENT_MENTION_VARNAME,
  ELEMENT_MENTION_VARNAME_INPUT,
} from './defaults';

/**
 * Enables support for autocompleting @mentions.
 */
export const createMentionPlugin = createPluginFactory<MentionVarnamePlugin>({
  key: ELEMENT_MENTION_VARNAME,
  isElement: true,
  isInline: true,
  isVoid: true,
  handlers: {
    onKeyDown: (editor: PlateEditor) =>
      moveSelectionByOffset(editor, { query: isSelectionInMentionInput }),
  },
  withOverrides: withMention,
  options: {
    trigger: '@',
    createMentionNode: (item) => ({ value: item.text }),
  },
  plugins: [
    {
      key: ELEMENT_MENTION_VARNAME_INPUT,
      isElement: true,
      isInline: true,
    },
  ],
  then: (editor, { key }) => ({
    options: {
      id: key,
    },
  }),
});
