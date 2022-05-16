import { ELEMENT_PLOT, MyElement } from '@decipad/editor-types';
import { createTEditor, TEditor, Value } from '@udecode/plate';
import { insertPlotBelow } from './plot';

describe('insertPlotBelow', () => {
  let editor!: TEditor<Value>;
  beforeEach(() => {
    editor = createTEditor();
    editor.children = [
      {
        type: 'p',
        id: 'asdf',
        children: [{ text: '' }],
      },
    ] as MyElement[];
  });

  it('inserts a plot element below given block path', () => {
    insertPlotBelow(editor, [0]);
    expect(editor).toHaveProperty('children.1.type', ELEMENT_PLOT);
  });

  it('inserts a plot element below the block containing given non-block path', () => {
    insertPlotBelow(editor, [0, 0]);
    expect(editor).toHaveProperty('children.1.type', ELEMENT_PLOT);
  });
});
