import { EditorController } from '@decipad/notebook-tabs';
import { it, expect } from 'vitest';
import { controllerProxy } from './controller-proxy';

it('Correctly proxies to controller in data tab', () => {
  const controller = new EditorController('id', []);
  controller.forceNormalize();

  controller.apply({
    type: 'insert_node',
    node: {
      id: '1',
      children: [],
    } as any,
    path: [1, 0],
  });

  const proxied = controllerProxy(controller, '1');
  proxied({
    type: 'insert_node',
    node: { id: '2', children: [] } as any,
    path: [0],
  });

  expect(controller.children[1].children).toMatchInlineSnapshot(`
    [
      {
        "children": [],
        "id": "2",
      },
      {
        "children": [],
        "id": "1",
      },
    ]
  `);
});

it('Correctly proxies to controller in other tabs', () => {
  const controller = new EditorController('id', []);
  controller.forceNormalize();

  controller.apply({
    type: 'insert_node',
    node: {
      id: '1',
      type: 'type',
      children: [],
    } as any,
    path: [2, 0],
  });

  const proxied = controllerProxy(controller, '1');
  proxied({
    type: 'insert_node',
    node: { id: '2', children: [] } as any,
    path: [0],
  });

  expect(controller.children[2].children).toMatchInlineSnapshot(`
    [
      {
        "children": [
          {
            "text": "",
          },
        ],
        "id": "2",
      },
      {
        "children": [
          {
            "text": "",
          },
        ],
        "id": "1",
        "type": "type",
      },
      {
        "children": [
          {
            "text": "",
          },
        ],
        "type": "p",
      },
    ]
  `);
});

it('proxies even if the element moves in the meantime', () => {
  const controller = new EditorController('id', []);
  controller.forceNormalize();

  controller.apply({
    type: 'insert_node',
    node: {
      id: '1',
      children: [{ text: '' }],
    } as any,
    path: [2, 0],
  });

  const proxied = controllerProxy(controller, '1');

  //
  // Let's insert a block above the one we are targetting.
  // Because that will change it's path.
  //

  controller.apply({
    type: 'insert_node',
    node: {
      id: 'above-the-one-we-want',
      children: [{ text: '' }],
    } as any,
    path: [2, 0],
  });

  proxied({
    type: 'insert_text',
    text: 'this text should go into correct id',
    offset: 0,
    path: [0, 0],
  });

  expect(controller.children[2].children).toMatchInlineSnapshot(`
    [
      {
        "children": [
          {
            "text": "",
          },
        ],
        "id": "above-the-one-we-want",
      },
      {
        "children": [
          {
            "text": "this text should go into correct id",
          },
        ],
        "id": "1",
      },
      {
        "children": [
          {
            "text": "",
          },
        ],
        "type": "p",
      },
    ]
  `);
});
