import {
  createPlateEditor,
  insertNodes,
  normalizeEditor,
  TEditor,
  TElement,
} from '@udecode/plate';
import { Node } from 'slate';
import {
  ColumnsElement,
  ELEMENT_CODE_BLOCK,
  ELEMENT_COLUMNS,
  ELEMENT_PARAGRAPH,
  ELEMENT_VARIABLE_DEF,
} from '@decipad/editor-types';
import { createNormalizeColumnsPlugin } from './createNormalizeColumnsPlugin';

let editor: TEditor<Value>;
beforeEach(() => {
  editor = createPlateEditor({
    plugins: [createNormalizeColumnsPlugin()],
  });
});

it('cannot be empty', () => {
  editor.children = [
    {
      type: ELEMENT_COLUMNS,
      children: [],
    } as TElement,
  ];
  normalizeEditor(editor, { force: true });
  expect(editor.children).toHaveLength(0);
});

it('cannot contain elements other than interactive inputs', () => {
  editor.children = [
    {
      type: ELEMENT_COLUMNS,
      children: [
        { text: 'text' },
        { type: ELEMENT_PARAGRAPH, children: [{ text: '' }] },
        { type: ELEMENT_CODE_BLOCK, children: [{ text: '' }] },
      ],
    } as TElement,
  ];
  normalizeEditor(editor, { force: true });
  expect(editor.children).toHaveLength(2);
  expect(editor.children).not.toContainEqual(
    expect.objectContaining({ type: ELEMENT_COLUMNS })
  );
});

describe('with interactive elements as children', () => {
  it('cannot contain less than 2 elements', () => {
    editor.children = [
      {
        type: ELEMENT_COLUMNS,
        children: [{ type: ELEMENT_VARIABLE_DEF, children: [{ text: '' }] }],
      } as TElement,
    ];
    normalizeEditor(editor, { force: true });
    expect(editor.children).toHaveLength(1);
    expect(editor.children[0]).toHaveProperty('type', ELEMENT_VARIABLE_DEF);
  });
  it('can contain 2 or more elements', () => {
    editor.children = [
      {
        type: ELEMENT_COLUMNS,
        children: [
          { type: ELEMENT_VARIABLE_DEF, children: [{ text: '' }] },
          { type: ELEMENT_VARIABLE_DEF, children: [{ text: '' }] },
        ],
      } as TElement,
    ];
    normalizeEditor(editor, { force: true });

    expect(editor.children).toHaveLength(1);
    expect(editor.children[0]).toHaveProperty('type', ELEMENT_COLUMNS);
    expect((editor.children[0] as ColumnsElement).children).toHaveLength(2);

    insertNodes(
      editor,
      {
        type: ELEMENT_VARIABLE_DEF,
        children: [{ text: '' }],
      } as Node,
      { at: [0, 0] }
    );
    normalizeEditor(editor, { force: true });

    expect(editor.children).toHaveLength(1);
    expect(editor.children[0]).toHaveProperty('type', ELEMENT_COLUMNS);
    expect((editor.children[0] as ColumnsElement).children).toHaveLength(3);
  });
});
