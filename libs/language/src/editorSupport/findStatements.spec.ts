import { findStatements, Statement } from './findStatements';

expect.addSnapshotSerializer({
  test: (thing) =>
    typeof thing.line === 'number' && typeof thing.type === 'string',
  serialize: (thing: Statement) => `${thing.type} in line ${thing.line}`,
});

it('can get us a list of statements', () => {
  expect(findStatements('')).toEqual([]);

  expect(findStatements('A = B')).toMatchInlineSnapshot(`
    Array [
      variable in line 0,
    ]
  `);

  expect(findStatements('A = B\n\nC = D')).toMatchInlineSnapshot(`
    Array [
      variable in line 0,
      variable in line 2,
    ]
  `);
});

it('finds function decls', () => {
  expect(findStatements('function x() => 1')).toMatchInlineSnapshot(`
    Array [
      function-declaration in line 0,
    ]
  `);
  expect(findStatements('function x() => 1\n\nfunction x() => 1'))
    .toMatchInlineSnapshot(`
      Array [
        function-declaration in line 0,
        function-declaration in line 2,
      ]
    `);
});

it('finds tables', () => {
  expect(findStatements('Table = { }')).toMatchInlineSnapshot(`
    Array [
      table in line 0,
    ]
  `);

  expect(findStatements('Table = { \n Column = 1\n }')).toMatchInlineSnapshot(`
    Array [
      table in line 0,
    ]
  `);

  expect(findStatements('Table = { }\nTable = { }')).toMatchInlineSnapshot(`
    Array [
      table in line 0,
      table in line 1,
    ]
  `);
});

it("finds regular ol' expressions", () => {
  expect(findStatements('1 + 1')).toMatchInlineSnapshot(`
    Array [
      expression in line 0,
    ]
  `);
});
