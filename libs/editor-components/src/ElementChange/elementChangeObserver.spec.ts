import {
  CodeLineV2Element,
  DropdownElement,
  ELEMENT_CAPTION,
  ELEMENT_CODE_LINE_V2,
  ELEMENT_CODE_LINE_V2_CODE,
  ELEMENT_DROPDOWN,
  ELEMENT_H1,
  ELEMENT_STRUCTURED_VARNAME,
  ELEMENT_VARIABLE_DEF,
  MyElement,
  VariableDropdownElement,
  createTPlateEditor,
} from '@decipad/editor-types';
import {
  ElementObserverFactory,
  elementChangeFunction,
} from './elementChangeObservable';
import { setNodes } from '@udecode/plate';

describe('observes changes in specific elements', () => {
  let editor = createTPlateEditor();
  editor.children = [{ type: ELEMENT_H1, id: '1', children: [{ text: '' }] }];
  editor = elementChangeFunction(editor);

  /**
   * We can test it this way because the editor.apply will run synchronously,
   * therefore any observer calls are done prior to `insertText` moving on.
   */
  it('listens to changes on H1 element', () => {
    const items: MyElement[] = [];

    const $ = ElementObserverFactory(editor, ELEMENT_H1);

    $?.subscribe((v) => items.push(v));

    editor.selection = {
      anchor: {
        path: [0, 0],
        offset: 0,
      },
      focus: {
        path: [0, 0],
        offset: 0,
      },
    };

    editor.insertText('hello');

    expect(items).toMatchInlineSnapshot(`
      Array [
        Object {
          "children": Array [
            Object {
              "text": "hello",
            },
          ],
          "id": "1",
          "type": "h1",
        },
      ]
    `);
  });

  it('listens to various changes on H1 element', () => {
    const items: MyElement[] = [];

    const $ = ElementObserverFactory(editor, ELEMENT_H1);
    $?.subscribe((v) => items.push(v));

    editor.selection = {
      anchor: {
        path: [0, 0],
        offset: 'hello'.length,
      },
      focus: {
        path: [0, 0],
        offset: 'hello'.length,
      },
    };

    editor.deleteBackward('character');
    expect(items[0]).toMatchInlineSnapshot(`
      Object {
        "children": Array [
          Object {
            "text": "hell",
          },
        ],
        "id": "1",
        "type": "h1",
      }
    `);

    editor.deleteBackward('character');
    expect(items[1]).toMatchInlineSnapshot(`
      Object {
        "children": Array [
          Object {
            "text": "hel",
          },
        ],
        "id": "1",
        "type": "h1",
      }
    `);

    editor.insertText('b');
    expect(items[2]).toMatchInlineSnapshot(`
      Object {
        "children": Array [
          Object {
            "text": "helb",
          },
        ],
        "id": "1",
        "type": "h1",
      }
    `);
  });

  it('Reuses observable objects from pool', () => {
    const $1 = ElementObserverFactory(editor, ELEMENT_H1);
    const $2 = ElementObserverFactory(editor, ELEMENT_H1);

    expect($1).toBeDefined();
    expect($2).toBeDefined();
    expect($1).toBe($2);
  });

  it('Can listen to different parts of object', () => {
    editor.children = [
      ...editor.children,
      {
        type: ELEMENT_CODE_LINE_V2,
        id: '2',
        children: [
          {
            type: ELEMENT_STRUCTURED_VARNAME,
            id: '3',
            children: [{ text: 'Varname' }],
          },
          {
            type: ELEMENT_CODE_LINE_V2_CODE,
            id: '4',
            children: [{ text: '1 + 1' }],
          },
        ],
      } satisfies CodeLineV2Element,
    ];

    editor.selection = {
      anchor: {
        path: [1, 0, 0],
        offset: 'Varname'.length,
      },
      focus: {
        path: [1, 0, 0],
        offset: 'Varname'.length,
      },
    };

    const codelineItems: MyElement[] = [];
    const varnameItems: MyElement[] = [];

    const codeline$ = ElementObserverFactory(editor, ELEMENT_CODE_LINE_V2);
    const varname$ = ElementObserverFactory(editor, ELEMENT_STRUCTURED_VARNAME);

    codeline$?.subscribe((v) => codelineItems.push(v));
    varname$?.subscribe((v) => varnameItems.push(v));

    editor.insertText('e');

    expect(codelineItems).toHaveLength(varnameItems.length);
    expect(codelineItems).toMatchInlineSnapshot(`
      Array [
        Object {
          "children": Array [
            Object {
              "children": Array [
                Object {
                  "text": "Varnamee",
                },
              ],
              "id": "3",
              "type": "structured_varname",
            },
            Object {
              "children": Array [
                Object {
                  "text": "1 + 1",
                },
              ],
              "id": "4",
              "type": "code_line_v2_code",
            },
          ],
          "id": "2",
          "type": "code_line_v2",
        },
      ]
    `);
    expect(varnameItems).toMatchInlineSnapshot(`
      Array [
        Object {
          "children": Array [
            Object {
              "text": "Varnamee",
            },
          ],
          "id": "3",
          "type": "structured_varname",
        },
      ]
    `);

    editor.selection = {
      anchor: {
        path: [1, 1, 0],
        offset: '1 + 1'.length,
      },
      focus: {
        path: [1, 1, 0],
        offset: '1 + 1'.length,
      },
    };

    editor.insertText(' ');

    expect(codelineItems).toHaveLength(2);
    expect(varnameItems).toHaveLength(1);
  });

  it.only('should listen on set_node operations', () => {
    editor.children = [
      ...editor.children,
      {
        id: '5',
        type: ELEMENT_VARIABLE_DEF,
        variant: 'dropdown',
        children: [
          {
            id: '6',
            type: ELEMENT_CAPTION,
            children: [{ text: 'Name' }],
            icon: 'some',
            color: 'color',
          },
          {
            id: '7',
            type: ELEMENT_DROPDOWN,
            options: [{ id: 'dropdown-1', value: '12' }],
            children: [{ text: '' }],
          },
        ],
      } satisfies VariableDropdownElement,
    ];

    const changes: MyElement[] = [];
    const dropdown$ = ElementObserverFactory(editor, ELEMENT_DROPDOWN);

    dropdown$?.subscribe((v) => changes.push(v));

    setNodes(
      editor,
      {
        options: [{ id: 'dropdown-2', value: '13' }],
      } satisfies Partial<DropdownElement>,
      { at: [editor.children.length - 1, 1] }
    );

    expect(changes).toMatchInlineSnapshot(`
      Array [
        Object {
          "children": Array [
            Object {
              "text": "",
            },
          ],
          "id": "7",
          "options": Array [
            Object {
              "id": "dropdown-2",
              "value": "13",
            },
          ],
          "type": "dropdown",
        },
      ]
    `);
  });
});
