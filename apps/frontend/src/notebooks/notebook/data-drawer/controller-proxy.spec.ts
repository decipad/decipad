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
      type: 'you need a type?',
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

  expect(controller.children[1].children).toMatchInlineSnapshot([
    {
      children: [
        {
          children: [],
          id: '2',
        },
      ],
      id: '1',
    },
  ]);
});

it('Correctly proxies to controller in other tabs', () => {
  const controller = new EditorController('id', []);
  controller.forceNormalize();

  controller.withoutNormalizing(() => {
    controller.apply({
      type: 'insert_node',
      node: {
        id: '1',
        type: 'type',
        children: [],
      } as any,
      path: [2, 0],
    });

    controller.apply({
      type: 'insert_node',
      node: {
        id: '1-0',
        children: [],
      } as any,
      path: [2, 0, 0],
    });
  });

  const proxied = controllerProxy(controller, '1');
  proxied({
    type: 'insert_node',
    node: { id: '2', children: [] } as any,
    path: [0],
  });

  expect(controller.children[2].children).toMatchInlineSnapshot([
    {
      children: [
        {
          children: [
            {
              text: '',
            },
          ],
          id: '2',
        },
        {
          children: [
            {
              text: '',
            },
          ],
          id: '1-0',
        },
      ],
      id: '1',
      type: 'type',
    },
    {
      children: [
        {
          text: '',
        },
      ],
      type: 'p',
    },
  ]);
});
