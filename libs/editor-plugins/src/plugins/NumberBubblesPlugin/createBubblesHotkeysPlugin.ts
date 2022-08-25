import { ELEMENT_INLINE_NUMBER } from '@decipad/editor-types';
import { getCollapsedSelection, isElementOfType } from '@decipad/editor-utils';
import { getAboveNode, getNodeString } from '@udecode/plate';
import { createOnKeyDownPluginFactory } from '../../pluginFactories';
import { cleanUpInlineNumber, jumpOutInlineNumber } from './helpers';

const END_EDITING_KEYS = ['Tab', 'Enter'];

export const createBubblesHotkeysPlugin = createOnKeyDownPluginFactory({
  name: 'NUMBER_BUBBLES_HOTKEYS_PLUGIN',
  plugin: (editor) => (event) => {
    const { selection } = editor;
    if (!selection) return;

    const cursor = getCollapsedSelection(editor); // change to getCollapsedSelection (no throw)
    if (!cursor) return;

    const nodeEntry = getAboveNode(editor, { at: cursor });
    if (!nodeEntry) return;

    const node = nodeEntry[0];
    const isBubble = isElementOfType(node, ELEMENT_INLINE_NUMBER);

    if (!isBubble) return;

    if (END_EDITING_KEYS.includes(event.key)) {
      event.preventDefault();

      cleanUpInlineNumber(editor, node);
      jumpOutInlineNumber(editor, node);
    }

    const pressedSpace = event.key === ' ';
    const endsWithSpace = getNodeString(node)
      .replace(/[\u200B]/g, '')
      .endsWith(' ');

    if (pressedSpace && endsWithSpace) {
      event.preventDefault();

      cleanUpInlineNumber(editor, node);
      jumpOutInlineNumber(editor, node);
    }
  },
});
