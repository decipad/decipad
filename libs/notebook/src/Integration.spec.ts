import { Computer } from '@decipad/computer';
import { plugins } from '../../editor-config/src/configuration/plugins';
import {
  ELEMENT_CODE_LINE_V2,
  ELEMENT_TAB,
  ELEMENT_TITLE,
} from '@decipad/editor-types';
import { EditorController } from '@decipad/notebook-tabs';
import { Subject } from 'rxjs';
import { TOperation } from '@udecode/plate-common';

//
// Integration tests.
//

jest.mock('nanoid', () => {
  return {
    nanoid: () => {
      return 'mocked_id';
    },
  };
});

describe('Broken notebook', () => {
  const computer = new Computer();
  const events = () => {};
  const readOnly = false;
  const interactions = new Subject();

  const editorPlugins = plugins({
    computer,
    events: events as any,
    readOnly,
    interactions: interactions as any,
  });

  //
  // What is happening.
  //
  // Imagine that you end up in a bad state. And you have something with empty children.
  // Slate says this is a big no, because it would put nodes in a bad state.
  //
  // However, imagine that one of your normalizers actually does this.
  // And then the editor controller, will apply its own normalizations.
  //
  // 1. Remove node for normalization (sub editor)
  // 2. Root Editor, normalizers, adds empty text node.
  // 3. Remove node for normalization.
  // 4. Ad infinitium
  //

  it('is true', () => {
    const controller = new EditorController('id', editorPlugins);
    const { apply } = controller;

    const ops: Array<TOperation> = [];

    controller.apply = (op) => {
      ops.push(op);
      if (ops.length === 2) {
        throw new Error('test');
      }
      apply.bind(controller)(op);
    };

    controller.withoutNormalizing(() => {
      controller.apply({
        type: 'insert_node',
        path: [0],
        node: {
          type: ELEMENT_TITLE,
          children: [{ text: 'title' }],
        },
      });

      controller.apply({
        type: 'insert_node',
        path: [1],
        node: {
          type: ELEMENT_TAB,
          children: [
            {
              type: ELEMENT_CODE_LINE_V2,
              id: 'code_line_v2',
              children: [],
            },
          ],
        },
      });
    });

    expect(controller.children).toMatchInlineSnapshot(`
      [
        {
          "children": [
            {
              "text": "title",
            },
          ],
          "type": "title",
        },
        {
          "children": [
            {
              "children": [
                {
                  "text": "",
                },
              ],
              "id": "code_line_v2",
              "type": "code_line_v2",
            },
          ],
          "icon": undefined,
          "id": "mocked_id",
          "isHidden": undefined,
          "name": "New Tab",
          "type": "tab",
        },
      ]
    `);

    expect(ops).toMatchInlineSnapshot(`
      [
        {
          "FROM_ROOT": true,
          "node": {
            "children": [
              {
                "text": "title",
              },
            ],
            "type": "title",
          },
          "path": [
            0,
          ],
          "type": "insert_node",
        },
        {
          "FROM_ROOT": true,
          "node": {
            "children": [
              {
                "children": [],
                "id": "code_line_v2",
                "type": "code_line_v2",
              },
            ],
            "type": "tab",
          },
          "path": [
            1,
          ],
          "type": "insert_node",
        },
        {
          "FROM_MIRROR": true,
          "FROM_ROOT": true,
          "node": {
            "text": "",
          },
          "path": [
            1,
            0,
            0,
          ],
          "type": "insert_node",
        },
      ]
    `);
  });
});
