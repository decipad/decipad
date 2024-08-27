import { beforeEach } from 'vitest';
import { toEqual } from 'vitest';
import { expect, describe, it } from 'vitest';
import type { MyEditor } from '@decipad/editor-types';
import {
  createMyPlateEditor,
  ELEMENT_INLINE_NUMBER,
  ELEMENT_PARAGRAPH,
} from '@decipad/editor-types';
import { getRange, getStartPoint } from '@udecode/plate-common';
import { createSelectionShortcutPlugin } from './createSelectionShortcutPlugin';

const triggerKeyDownEvent = (
  editor: MyEditor,
  key: string,
  { metaKey }: { metaKey: boolean }
) => {
  const event = new KeyboardEvent('keydown', {
    key,
    metaKey,
    cancelable: true,
  });
  // @ts-expect-error DOM KeyboardEvent vs React event
  createSelectionShortcutPlugin().handlers?.onKeyDown?.(editor)(event);
};

let editor: MyEditor;
beforeEach(() => {
  editor = createMyPlateEditor({
    plugins: [
      {
        key: ELEMENT_PARAGRAPH,
        isElement: true,
      },
      {
        key: ELEMENT_INLINE_NUMBER,
        isElement: true,
        isInline: true,
      },
      createSelectionShortcutPlugin(),
    ],
  });
  editor.children = [
    {
      type: ELEMENT_PARAGRAPH,
      children: [
        { text: 'Lorem ipsum' },
        { text: 'dolor sit', bold: true },
        { type: ELEMENT_INLINE_NUMBER, children: [{ text: 'amet' }] },
      ],
    } as never,
    {
      type: ELEMENT_PARAGRAPH,
      children: [{ text: 'consectetur adipiscing elit' }],
    } as never,
  ];
});

describe('pressing cmd+a', () => {
  describe('when selection is null', () => {
    it('default behaviour should happen', () => {
      const previousSelection = editor.selection;
      triggerKeyDownEvent(editor, 'a', { metaKey: true });
      expect(editor.selection).toEqual(previousSelection);
    });
  });

  describe('when selection spans an entire element', () => {
    it('removes editor selection', () => {
      const previousSelection = getRange(editor, [1]);
      editor.selection = previousSelection;
      triggerKeyDownEvent(editor, 'a', { metaKey: true });
      expect(editor.selection).toEqual(null);
    });
  });

  describe('when selection is collapsed in one element', () => {
    it('should select the entire element', () => {
      const expectedSelection = getRange(editor, [0]);
      editor.selection = {
        focus: getStartPoint(editor, [0]),
        anchor: getStartPoint(editor, [0]),
      };
      triggerKeyDownEvent(editor, 'a', { metaKey: true });
      expect(editor.selection).toEqual(expectedSelection);
    });
  });

  describe('when selection is a sub-range of one element', () => {
    it('should deselect editor and select using blockSelectionStore', () => {
      editor.selection = {
        focus: getStartPoint(editor, [0, 0]),
        anchor: getStartPoint(editor, [0, 1]),
      };
      triggerKeyDownEvent(editor, 'a', { metaKey: true });
      expect(editor.selection).toEqual(null);
    });
  });
});
