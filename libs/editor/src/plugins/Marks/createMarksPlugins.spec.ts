import { kinds as elements } from '@decipad/editor-types';
import { createEditorPlugins, SPEditor } from '@udecode/plate';
import { createMarksPlugins } from './createMarksPlugins';

describe('Ctrl+b', () => {
  let editor!: SPEditor;
  beforeEach(() => {
    editor = createEditorPlugins();
  });
  const pressCtrlB = () => {
    createMarksPlugins().forEach((plugin) => {
      plugin.onKeyDown?.(editor)?.(
        // @ts-expect-error DOM KeyboardEvent vs React event
        new KeyboardEvent('keydown', {
          key: 'b',
          ctrlKey: true,
          // @ts-expect-error nonstandard but widely supported property
          which: 66,
        })
      );
    });
  };

  it('turns text in a paragraph bold', () => {
    editor.children = [
      { type: elements.ELEMENT_PARAGRAPH, children: [{ text: 'text' }] },
    ];
    editor.selection = {
      anchor: { path: [0, 0], offset: 0 },
      focus: { path: [0, 0], offset: 'text'.length },
    };

    pressCtrlB();
    expect(editor.children[0].children[0]).toHaveProperty('bold', true);
  });

  it('is ignored in a code block', () => {
    editor.children = [
      { type: elements.ELEMENT_CODE_BLOCK, children: [{ text: 'text' }] },
    ];
    editor.selection = {
      anchor: { path: [0, 0], offset: 0 },
      focus: { path: [0, 0], offset: 'text'.length },
    };

    pressCtrlB();
    expect(editor.children[0].children[0]).not.toHaveProperty('bold');
  });
});
