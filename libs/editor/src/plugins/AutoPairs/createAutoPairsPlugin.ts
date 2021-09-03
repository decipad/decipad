import { ELEMENT_CODE_LINE, getParent, PlatePlugin } from '@udecode/plate';
import { Range, Transforms } from 'slate';

export const createAutoPairsPlugin = (): PlatePlugin => ({
  onKeyDown: (editor) => (event) => {
    const { selection } = editor;

    const pairs = [
      {
        start: '{',
        end: '}',
      },
      { start: '[', end: ']' },
      {
        start: '(',
        end: ')',
      },
    ];

    if (selection) {
      const cursor = Range.start(selection);
      const parentEntry = getParent(editor, cursor);

      if (parentEntry) {
        const [node] = parentEntry;

        if (node.type === ELEMENT_CODE_LINE) {
          const activePair = pairs.find((pair) => pair.start === event.key);
          if (activePair) {
            event.preventDefault();
            editor.insertText(activePair.start + activePair.end);
            Transforms.move(editor, {
              distance: 1,
              unit: 'offset',
              reverse: true,
            });
          }

          const endPair = pairs.find((pair) => pair.end === event.key);

          if (endPair) {
            event.preventDefault();
            Transforms.move(editor, {
              distance: 1,
              unit: 'offset',
            });
          }
        }
      }
    }
  },
});
