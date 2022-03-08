import { elements } from '@decipad/editor-config';
import { ElementKind } from '@decipad/editor-types';
import { createCodeBlockPlugin, createEditorPlugins } from '@udecode/plate';
import { execute, SlashCommand } from './slashCommands';

const expectedTypes: Record<SlashCommand, ElementKind> = {
  table: elements.ELEMENT_TABLE_INPUT,
  heading1: elements.ELEMENT_H2,
  heading2: elements.ELEMENT_H3,
  import: elements.ELEMENT_FETCH,
  'calculation-block': elements.ELEMENT_CODE_BLOCK,
  input: elements.ELEMENT_INPUT,
  'input-slider': elements.ELEMENT_RANGE_INPUT,
};

test.each(Object.entries(expectedTypes) as [SlashCommand, ElementKind][])(
  'command "%s" replaces the block with a "%s" block',
  (command, expectedType) => {
    const editor = createEditorPlugins({ plugins: [createCodeBlockPlugin()] });
    editor.children = [
      { type: elements.ELEMENT_PARAGRAPH, children: [{ text: '/cmd' }] },
    ];

    execute(editor, [0, 0], command);
    expect(editor.children).toEqual([
      expect.objectContaining({ type: expectedType }),
    ]);
  }
);
