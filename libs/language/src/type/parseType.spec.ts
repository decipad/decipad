import { Type } from '.';
import { parseFunctionSignature, parseType } from './parseType';

expect.addSnapshotSerializer({
  test(t) {
    return t instanceof Type;
  },
  serialize(type: Type) {
    return type.toString();
  },
});

it('creates primitives', () => {
  expect(parseType('number')?.toString()).toMatchInlineSnapshot(`"<number>"`);
  expect(parseType('string')?.toString()).toMatchInlineSnapshot(`"<string>"`);
  expect(parseType('boolean')?.toString()).toMatchInlineSnapshot(`"<boolean>"`);
});

it('creates columns', () => {
  expect(parseType('column<number, 2>')?.toString()).toMatchInlineSnapshot(
    `"<number> x 2"`
  );
  expect(
    parseType('column<column<number, 2>, 7>')?.toString()
  ).toMatchInlineSnapshot(`"<number> x 2 x 7"`);
  expect(parseType('column<number>')?.toString()).toMatchInlineSnapshot(
    `"<number> x unknown"`
  );
});

it('constructs anything', () => {
  expect(parseType('anything')?.toString()).toMatchInlineSnapshot(`"anything"`);
  expect(parseType('column<anything, 2>')?.toString()).toMatchInlineSnapshot(
    `"anything x 2"`
  );
});

it('understands symbols', () => {
  expect(parseType('number:A').toString()).toMatchInlineSnapshot(
    `"<number>:A"`
  );
  expect(parseType('column<anything:A, 3>').toString()).toMatchInlineSnapshot(
    `"anything:A x 3"`
  );
  expect(parseType('column<anything, 2>:A').toString()).toMatchInlineSnapshot(
    `"anything x 2:A"`
  );
  expect(parseType('A').toString()).toMatchInlineSnapshot(`"anything:A"`);
});

it('parses function sigs', () => {
  expect(parseFunctionSignature('number, number -> boolean'))
    .toMatchInlineSnapshot(`
      Object {
        "expectedArgs": Array [
          <number>,
          <number>,
        ],
        "returnType": <boolean>,
      }
    `);
});
