import { ELEMENT_H1, ELEMENT_PARAGRAPH } from '@decipad/editor-types';
import { createPlateEditor } from '@udecode/plate';
import { createPreventEnterHeaderPlugin } from './createPreventEnterHeaderPlugin';

const editor = createPlateEditor();
editor.children = [
  {
    type: ELEMENT_H1,
    id: '1',
    children: [
      {
        text: '',
      },
    ],
  },
  {
    type: ELEMENT_PARAGRAPH,
    id: '2',
    children: [
      {
        text: '',
      },
    ],
  },
];
editor.selection = {
  anchor: { path: [0, 0], offset: 0 },
  focus: { path: [0, 0], offset: 0 },
};

describe('Pressing enter on the title', () => {
  it('moves cursor down to the paragraph', () => {
    const event = new KeyboardEvent('keydown', {
      key: 'Enter',
    });
    // @ts-expect-error DOM KeyboardEvent vs React event
    createPreventEnterHeaderPlugin().handlers?.onKeyDown(editor)(event);
    expect(editor.children).toHaveLength(2);
    expect(editor.selection?.anchor.path).toMatchObject([1, 0]);
  });
});
