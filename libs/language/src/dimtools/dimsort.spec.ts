import * as Value from '../value';
import { build as t, Type } from '../type';

import { linearizeType, deLinearizeType } from './common';
import { sortTypeDimensions } from './dimsort';

const multiD = (...indexNames: (string | null)[]): Type => {
  const linearMockTypes = indexNames
    .map((idx) => t.column(t.string(), 123, idx))
    .concat(t.number());
  return deLinearizeType(linearMockTypes);
};

expect.addSnapshotSerializer({
  test: (t: unknown) => t instanceof Type,
  serialize: (t) =>
    linearizeType(t as Type)
      .filter((t) => t.cellType != null)
      .map((t) => String(t.indexedBy))
      .join(', '),
});
expect.addSnapshotSerializer({
  test: (t: unknown) => t instanceof Value.Column,
  serialize: (t) => JSON.stringify(t.getData()),
});

describe('sortTypes', () => {
  it('can do nothing if types are sorted', () => {
    expect(
      sortTypeDimensions('hello', multiD('hello', null))
    ).toMatchInlineSnapshot(`hello, null`);
    expect(
      sortTypeDimensions(null, multiD(null, 'hello'))
    ).toMatchInlineSnapshot(`null, hello`);
  });

  it('can swap the first and second types', () => {
    expect(
      sortTypeDimensions('hello', multiD(null, 'hello'))
    ).toMatchInlineSnapshot(`hello, null`);
  });

  it('can swap the second and third types', () => {
    expect(
      sortTypeDimensions('hello', multiD(null, null, null, 'hello'))
    ).toMatchInlineSnapshot(`hello, null, null, null`);
  });
});
