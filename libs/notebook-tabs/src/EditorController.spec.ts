/* eslint-disable no-plusplus */
import { MyValue } from '@decipad/editor-types';
import { EditorController } from './EditorController';
import { Node } from 'slate';

let mockCounter = 0;
jest.mock('nanoid', () => {
  return {
    nanoid: () => {
      const id = mockCounter++;
      return id.toString();
    },
  };
});

describe('Translating paths by adding tab index', () => {
  const controller = new EditorController('id', []);

  it('Translates insert_text', () => {
    const translatedOp = controller.TranslateOpUp(0, {
      type: 'insert_text',
      path: [1, 0],
      offset: 5,
      text: 'Hello',
    });

    expect(translatedOp).toMatchObject({
      type: 'insert_text',
      path: [0, 1, 0],
      offset: 5,
      text: 'Hello',
    });
  });

  it('Translates move_node operation', () => {
    const translatedOp = controller.TranslateOpUp(5, {
      type: 'move_node',
      path: [1, 0],
      newPath: [2, 0],
    });

    expect(translatedOp).toMatchObject({
      type: 'move_node',
      path: [5, 1, 0],
      newPath: [5, 2, 0],
    });
  });

  it('Translates set_selection operation', () => {
    const translatedOp = controller.TranslateOpUp(2, {
      type: 'set_selection',
      properties: {
        focus: {
          path: [1, 2, 3],
          offset: 2,
        },
        anchor: {
          path: [1, 2, 3],
          offset: 2,
        },
      },
      newProperties: {
        focus: {
          path: [3, 2, 3],
          offset: 4,
        },
        anchor: {
          path: [1, 2, 3],
          offset: 2,
        },
      },
    });

    expect(translatedOp).toMatchObject({
      type: 'set_selection',
      properties: {
        focus: {
          path: [2, 1, 2, 3],
          offset: 2,
        },
        anchor: {
          path: [2, 1, 2, 3],
          offset: 2,
        },
      },
      newProperties: {
        focus: {
          path: [2, 3, 2, 3],
          offset: 4,
        },
        anchor: {
          path: [2, 1, 2, 3],
          offset: 2,
        },
      },
    });
  });
});

describe('Translating paths into sub editor operations', () => {
  const controller = new EditorController('id', []);

  it('Translates insert_text', () => {
    const translatedOp = controller.TranslateOpDown({
      type: 'insert_text',
      path: [0, 1, 0],
      offset: 5,
      text: 'Hello',
    });

    expect(translatedOp).toMatchObject([
      0,
      {
        type: 'insert_text',
        path: [1, 0],
        offset: 5,
        text: 'Hello',
      },
    ]);
  });

  it('Translates move_node operation', () => {
    const translatedOp = controller.TranslateOpDown({
      type: 'move_node',
      path: [1, 1, 0],
      newPath: [1, 2, 0],
    });

    expect(translatedOp).toMatchObject([
      1,
      {
        type: 'move_node',
        path: [1, 0],
        newPath: [2, 0],
      },
    ]);
  });

  it('Translates set_selection operation', () => {
    const translatedOp = controller.TranslateOpDown({
      type: 'set_selection',
      properties: {
        focus: {
          path: [6, 1, 2, 3],
          offset: 2,
        },
        anchor: {
          path: [6, 1, 2, 3],
          offset: 2,
        },
      },
      newProperties: {
        focus: {
          path: [6, 3, 2, 3],
          offset: 4,
        },
        anchor: {
          path: [6, 1, 2, 3],
          offset: 2,
        },
      },
    });

    expect(translatedOp).toMatchObject([
      6,
      {
        type: 'set_selection',
        properties: {
          focus: {
            path: [1, 2, 3],
            offset: 2,
          },
          anchor: {
            path: [1, 2, 3],
            offset: 2,
          },
        },
        newProperties: {
          focus: {
            path: [3, 2, 3],
            offset: 4,
          },
          anchor: {
            path: [1, 2, 3],
            offset: 2,
          },
        },
      },
    ]);
  });
});

describe('Sub editors behavior', () => {
  it('should update controller children object if editor changes', () => {
    const controller = new EditorController('id', []);
    controller.EnsureInitialDoc([
      {
        type: 'p',
        id: 'p1',
        children: [{ text: '' }],
      } as Node,
    ]);

    expect(controller.SubEditors).toHaveLength(1);
    expect(controller.children).toHaveLength(2);

    const child = controller.children[1];
    const editor = controller.SubEditors[0];

    expect(editor.children === child.children).toBeTruthy();
    editor.select({
      anchor: { path: [0, 0], offset: 0 },
      focus: { path: [0, 0], offset: 0 },
    });
    editor.insertText('test');
    expect(editor.children === child.children).toBeTruthy();

    expect(editor.children).toMatchObject([
      {
        type: 'p',
        id: 'p1',
        children: [{ text: 'test' }],
      },
    ]);

    expect(child.children).toMatchObject([
      {
        type: 'p',
        id: 'p1',
        children: [{ text: 'test' }],
      },
    ]);
  });
});

describe('Migrating old documents into tabs', () => {
  it('EASY TEST | Should wrap content into tab and seperate title', () => {
    const controller = new EditorController('id', []);

    const easyNotebook: MyValue = [
      {
        type: 'h1',
        id: 'h1',
        children: [{ text: 'This is the title' }],
      },

      {
        type: 'p',
        id: 'p1',
        children: [{ text: 'This is another paragraph' }],
      },
    ];

    controller.apply({
      type: 'insert_node',
      path: [0],
      node: easyNotebook[0],
    });

    controller.apply({
      type: 'insert_node',
      path: [1],
      node: easyNotebook[1],
    });

    controller.Loaded();

    expect(controller.children).toHaveLength(2);
    expect(controller.children).toMatchInlineSnapshot(`
      Array [
        Object {
          "children": Array [
            Object {
              "text": "This is the title",
            },
          ],
          "id": "h1",
          "type": "title",
        },
        Object {
          "children": Array [
            Object {
              "children": Array [
                Object {
                  "text": "This is another paragraph",
                },
              ],
              "id": "p1",
              "type": "p",
            },
          ],
          "id": "3",
          "name": "my tab!",
          "type": "tab",
        },
      ]
    `);
  });
});
