import { Type, serializeType } from '.';
import { narrowFunctionCall, narrowTypes } from './narrowing';
import { parseFunctionSignature, parseType } from './parseType';

expect.addSnapshotSerializer({
  test(t) {
    return t instanceof Type;
  },
  serialize(type: Type) {
    return JSON.stringify(serializeType(type));
  },
});

it('can narrow some types', () => {
  expect(
    narrowTypes(parseType('number'), parseType('number'))
  ).toMatchInlineSnapshot(`{"kind":"number","unit":null}`);
  expect(
    narrowTypes(parseType('boolean'), parseType('boolean'))
  ).toMatchInlineSnapshot(`{"kind":"boolean"}`);

  expect(
    narrowTypes(parseType('number'), parseType('string')).errorCause
  ).toMatchInlineSnapshot(`[Error: Inference Error: expected-but-got]`);
});

it('can narrow `anything`', () => {
  expect(
    narrowTypes(parseType('column<number, 2>'), parseType('anything'))
  ).toMatchInlineSnapshot(
    `{"kind":"column","indexedBy":null,"cellType":{"kind":"number","unit":null},"columnSize":2}`
  );
  expect(
    narrowTypes(
      parseType('column<number, 2>'),
      parseType('column<anything, 2>')
    )
  ).toMatchInlineSnapshot(
    `{"kind":"column","indexedBy":null,"cellType":{"kind":"number","unit":null},"columnSize":2}`
  );
});

it('can narrow columns', () => {
  expect(
    narrowTypes(parseType('column<number>'), parseType('column<number, 2>'))
      .columnSize
  ).toMatchInlineSnapshot(`2`);
  expect(
    narrowTypes(parseType('column<number, 2>'), parseType('column<number>'))
      .columnSize
  ).toMatchInlineSnapshot(`2`);
});

it('explains where the error came from', () => {
  expect(
    narrowTypes(parseType('column<range<number>>'), parseType('column<string>'))
      .cellType?.errorCause?.pathToError
  ).toEqual(['column']);

  expect(
    narrowTypes(
      parseType('column<range<number>>'),
      parseType('column<range<string>>')
    )?.cellType?.rangeOf?.errorCause?.pathToError
  ).toEqual(['column', 'range']);
});

describe('narrow func call', () => {
  it('validates args', () => {
    expect(
      narrowFunctionCall({
        args: [parseType('number'), parseType('number')],
        ...parseFunctionSignature('number, number -> string'),
      })
    ).toMatchInlineSnapshot(`{"kind":"string"}`);

    expect(
      narrowFunctionCall({
        args: [parseType('string'), parseType('number')],
        ...parseFunctionSignature('number, number -> string'),
      }).errorCause
    ).toMatchInlineSnapshot(`[Error: Inference Error: expected-but-got]`);
  });

  it('propagates symbols to ret', () => {
    expect(
      narrowFunctionCall({
        args: [parseType('number')],
        ...parseFunctionSignature('A -> A'),
      })
    ).toMatchInlineSnapshot(`{"kind":"number","unit":null}`);

    expect(
      narrowFunctionCall({
        args: [parseType('column<boolean, 2>')],
        ...parseFunctionSignature('column<A> -> A'),
      })
    ).toMatchInlineSnapshot(`{"kind":"boolean"}`);

    expect(
      narrowFunctionCall({
        args: [parseType('column<number, 2>')],
        ...parseFunctionSignature('column<number:A>:B -> column<A>:B'),
      })
    ).toMatchInlineSnapshot(
      `{"kind":"column","indexedBy":null,"cellType":{"kind":"number","unit":null},"columnSize":2}`
    );
  });
});
