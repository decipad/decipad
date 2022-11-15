import { Computer } from '@decipad/computer';
import { createTPlateEditor } from '@decipad/editor-types';
import { noop } from '@decipad/utils';
import { BaseEditor, Transforms } from 'slate';
import { plugins } from '../configuration';
import { createSubEditor } from '../createSubEditor';

let parentEditor = createTPlateEditor();
beforeEach(() => {
  parentEditor = createTPlateEditor({
    plugins: plugins({
      computer: new Computer(),
      readOnly: false,
      events: noop,
    }),
  });

  parentEditor.selection = {
    anchor: { path: [1, 0], offset: 1 },
    focus: { path: [1, 0], offset: 3 },
  };

  parentEditor.children = [
    {
      type: 'h1',
      id: 'h1',
      children: [{ text: 'h1 text' }],
    },
    {
      id: 'subeditor-root',
      type: 'p',
      children: [{ text: 'child text' }],
    },
  ];
});

const childrenAndSelection = (editor: BaseEditor) => ({
  children: editor.children,
  selection: editor.selection,
});
it('creates sub editor', async () => {
  const subEditor = createSubEditor(parentEditor, 'subeditor-root', {});

  expect(childrenAndSelection(subEditor)).toMatchInlineSnapshot(`
    Object {
      "children": Array [
        Object {
          "children": Array [
            Object {
              "text": "child text",
            },
          ],
          "id": "subeditor-root",
          "type": "p",
        },
      ],
      "selection": null,
    }
  `);
});

it('syncs selection from child', async () => {
  const subEditor = createSubEditor(parentEditor, 'subeditor-root', {});

  // Selected "child text"
  Transforms.select(subEditor, [0, 0]);
  expect(parentEditor.selection).toMatchInlineSnapshot(`
    Object {
      "anchor": Object {
        "offset": 0,
        "path": Array [
          1,
          0,
        ],
      },
      "focus": Object {
        "offset": 10,
        "path": Array [
          1,
          0,
        ],
      },
    }
  `);

  // Selected "hi" (1..3)
  Transforms.select(subEditor, {
    anchor: { path: [0, 0], offset: 1 },
    focus: { path: [0, 0], offset: 3 },
  });
  expect(parentEditor.selection).toMatchInlineSnapshot(`
    Object {
      "anchor": Object {
        "offset": 1,
        "path": Array [
          1,
          0,
        ],
      },
      "focus": Object {
        "offset": 3,
        "path": Array [
          1,
          0,
        ],
      },
    }
  `);
});
