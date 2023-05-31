import { tableFlip } from './tableFlip';

it('flips array of objects to object with lists', () => {
  const myArrayObject = [
    {
      aKey: 123,
      anotherKey: 'hello',
    },
    {
      aKey: 420,
      anotherKey: 'world',
    },
  ];

  expect(tableFlip(myArrayObject)).toMatchInlineSnapshot(`
    Object {
      "aKey": Array [
        123,
        420,
      ],
      "anotherKey": Array [
        "hello",
        "world",
      ],
    }
  `);
});

it('flips array with items of dodgy types', () => {
  const myArrayObject = [
    {
      aKey: () => {
        // eslint-disable-next-line
      },
      anotherKey: console,
    },
    {
      aKey: [1, 2, 3],
      anotherKey: 'world',
    },
  ];

  expect(tableFlip(myArrayObject)).toMatchInlineSnapshot(`
    Object {
      "aKey": Array [
        undefined,
        undefined,
      ],
      "anotherKey": Array [
        undefined,
        "world",
      ],
    }
  `);
});

it.todo('Allows for nested structured');
