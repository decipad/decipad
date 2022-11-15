import { Computer } from '@decipad/computer';
import { createTPlateEditor, MyEditor } from '@decipad/editor-types';
import { noop } from '@decipad/utils';
import { BaseEditor, Point, Transforms } from 'slate';
import { plugins } from '../configuration';
import { createSubEditor } from './createSubEditor';

jest.mock('nanoid', () => ({ nanoid: () => 'random-id' }));
expect.addSnapshotSerializer({
  test: (thing) => Point.isPoint(thing),
  print: (point: Point) =>
    'Point { ' +
    JSON.stringify(point.path) +
    ' at offset ' +
    point.offset +
    ' }',
});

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

const childrenAndSelection = (editor: MyEditor) => ({
  children: editor.children.filter(
    (child) => (child.id as string) === 'subeditor-root'
  ),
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
  await Promise.resolve(); // wait for microtask queue to call onChange
  expect(parentEditor.selection).toMatchInlineSnapshot(`
    Object {
      "anchor": Point { [1,0] at offset 0 },
      "focus": Point { [1,0] at offset 10 },
    }
  `);

  // Selected "hi" (1..3)
  Transforms.select(subEditor, {
    anchor: { path: [0, 0], offset: 1 },
    focus: { path: [0, 0], offset: 3 },
  });
  await Promise.resolve(); // wait for microtask queue to call onChange
  expect(parentEditor.selection).toMatchInlineSnapshot(`
    Object {
      "anchor": Point { [1,0] at offset 1 },
      "focus": Point { [1,0] at offset 3 },
    }
  `);
});

it('syncs selection from parent', async () => {
  const subEditor = createSubEditor(parentEditor, 'subeditor-root', {});

  // Selected nothing
  Transforms.select(parentEditor, [0, 0]);
  await Promise.resolve(); // wait for microtask queue to call onChange
  expect(subEditor.selection).toMatchInlineSnapshot(`null`);

  // Selected "child text"
  Transforms.select(parentEditor, [1, 0]);
  await Promise.resolve(); // wait for microtask queue to call onChange
  expect(subEditor.selection).toMatchInlineSnapshot(`
    Object {
      "anchor": Point { [0,0] at offset 0 },
      "focus": Point { [0,0] at offset 10 },
    }
  `);

  // Selected "hi" (1..3)
  Transforms.select(parentEditor, {
    anchor: { path: [1, 0], offset: 1 },
    focus: { path: [1, 0], offset: 3 },
  });
  await Promise.resolve(); // wait for microtask queue to call onChange
  expect(subEditor.selection).toMatchInlineSnapshot(`
    Object {
      "anchor": Point { [0,0] at offset 1 },
      "focus": Point { [0,0] at offset 3 },
    }
  `);
});

it('syncs operations between editors', async () => {
  const childEditor = createSubEditor(parentEditor, 'subeditor-root', {});

  Transforms.insertText(parentEditor, ':', {
    at: {
      path: [1, 0],
      offset: 5,
    },
  });

  await Promise.resolve(); // wait for microtask queue to call onChange

  expect(childrenAndSelection(parentEditor)).toMatchInlineSnapshot(`
    Object {
      "children": Array [
        Object {
          "children": Array [
            Object {
              "text": "child: text",
            },
          ],
          "id": "subeditor-root",
          "type": "p",
        },
      ],
      "selection": Object {
        "anchor": Point { [1,0] at offset 1 },
        "focus": Point { [1,0] at offset 3 },
      },
    }
  `);
  expect(childrenAndSelection(childEditor)).toMatchInlineSnapshot(`
    Object {
      "children": Array [
        Object {
          "children": Array [
            Object {
              "text": "child: text",
            },
          ],
          "id": "subeditor-root",
          "type": "p",
        },
      ],
      "selection": Object {
        "anchor": Point { [0,0] at offset 1 },
        "focus": Point { [0,0] at offset 3 },
      },
    }
  `);

  Transforms.insertText(childEditor, '[hi]');

  await Promise.resolve(); // wait for microtask queue to call onChange

  expect(childrenAndSelection(parentEditor)).toMatchInlineSnapshot(`
    Object {
      "children": Array [
        Object {
          "children": Array [
            Object {
              "text": "c[hi]ld: text",
            },
          ],
          "id": "subeditor-root",
          "type": "p",
        },
      ],
      "selection": Object {
        "anchor": Point { [1,0] at offset 5 },
        "focus": Point { [1,0] at offset 5 },
      },
    }
  `);
  expect(childrenAndSelection(childEditor)).toMatchInlineSnapshot(`
    Object {
      "children": Array [
        Object {
          "children": Array [
            Object {
              "text": "c[hi]ld: text",
            },
          ],
          "id": "subeditor-root",
          "type": "p",
        },
      ],
      "selection": Object {
        "anchor": Point { [0,0] at offset 5 },
        "focus": Point { [0,0] at offset 5 },
      },
    }
  `);
});
