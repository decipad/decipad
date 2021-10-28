import { fromJS } from '../interpreter/Value';
import * as Value from '../interpreter/Value';
import { build as t, Type } from '../type';

import { linearizeType } from './common';
import {
  sortTypeDimensions,
  deLinearizeType,
  sortValueDimensions,
  getIndices,
} from './dimsort';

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

it('can get some indices, in order', () => {
  expect(Array.from(getIndices([false, false], [1, 1]))).toEqual([[0, 0]]);
  expect(Array.from(getIndices([false, false], [2, 2]))).toEqual([
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ]);
  expect(Array.from(getIndices([false, false, false], [2, 2, 2]))).toEqual([
    [0, 0, 0],
    [0, 0, 1],
    [0, 1, 0],
    [0, 1, 1],
    [1, 0, 0],
    [1, 0, 1],
    [1, 1, 0],
    [1, 1, 1],
  ]);
});

it('can iterate some dimensions before others', () => {
  expect(Array.from(getIndices([false, true], [2, 2]))).toEqual([
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ]);

  expect(Array.from(getIndices([false, false, true], [2, 2, 2]))).toEqual([
    [0, 0, 0],
    [0, 1, 0],
    [1, 0, 0],
    [1, 1, 0],
    [0, 0, 1],
    [0, 1, 1],
    [1, 0, 1],
    [1, 1, 1],
  ]);
});

describe('sortValueDimensions', () => {
  it('can do nothing', () => {
    expect(
      sortValueDimensions(
        'hello',
        t.column(t.column(t.number(), 2), 3, 'hello'),
        fromJS([
          [1, 2],
          [3, 4],
          [5, 6],
        ]) as Value.Column
      )
    ).toMatchInlineSnapshot(`[[1,2],[3,4],[5,6]]`);
  });

  it('can sort a column like the types demand', () => {
    expect(
      sortValueDimensions(
        'hello',
        t.column(t.column(t.number(), 2, 'hello'), 3),
        fromJS([
          [1, 2],
          [3, 4],
          [5, 6],
        ]) as Value.Column
      )
    ).toMatchInlineSnapshot(`[[1,3,5],[2,4,6]]`);
  });

  it('treats tables as scalar', () => {
    const table = t.table({
      columnNames: ['Col'],
      columnTypes: [t.number()],
      length: 123,
    });
    const tableVal = Value.Column.fromNamedValues([Value.fromJS([1])], ['Col']);

    expect(
      sortValueDimensions(
        null,
        t.column(table, 2),
        Value.Column.fromValues([tableVal])
      )
    ).toEqual(Value.Column.fromValues([tableVal]));
  });

  it('can leave a 3D column as is because the index to iterate is already on top', () => {
    expect(
      sortValueDimensions(
        'hello',
        t.column(t.column(t.column(t.number(), 3), 2), 2, 'hello'),
        fromJS([
          [
            [1, 2, 2.5],
            [3, 4, 4.5],
          ],
          [
            [5, 6, 6.5],
            [7, 8, 8.5],
          ],
        ]) as Value.Column
      )
    ).toMatchInlineSnapshot(`[[[1,2,2.5],[3,4,4.5]],[[5,6,6.5],[7,8,8.5]]]`);

    expect(
      sortValueDimensions(
        null,
        t.column(t.column(t.column(t.number(), 3), 2), 2),
        fromJS([
          [
            [1, 2, 2.5],
            [3, 4, 4.5],
          ],
          [
            [5, 6, 6.5],
            [7, 8, 8.5],
          ],
        ]) as Value.Column
      )
    ).toMatchInlineSnapshot(`[[[1,2,2.5],[3,4,4.5]],[[5,6,6.5],[7,8,8.5]]]`);
  });

  it('can sort dimensions of a 3D column', () => {
    expect(
      sortValueDimensions(
        'hello',
        t.column(t.column(t.column(t.number(), 3), 2, 'hello'), 2),
        fromJS([
          [
            [1, 2, 2.5],
            [3, 4, 4.5],
          ],

          [
            [5, 6, 6.5],
            [7, 8, 8.5],
          ],
        ]) as Value.Column
      ).getData()
    ).toEqual([
      [
        [1, 2, 2.5],
        [5, 6, 6.5],
      ],
      [
        [3, 4, 4.5],
        [7, 8, 8.5],
      ],
    ]);

    expect(
      sortValueDimensions(
        'hello',
        t.column(t.column(t.column(t.number(), 3, 'hello'), 2), 2),
        fromJS([
          [
            [1, 2, 2.5],
            [3, 4, 4.5],
          ],

          [
            [5, 6, 6.5],
            [7, 8, 8.5],
          ],
        ]) as Value.Column
      ).getData()
    ).toEqual([
      [
        [1, 3],
        [5, 7],
      ],
      [
        [2, 4],
        [6, 8],
      ],
      [
        [2.5, 4.5],
        [6.5, 8.5],
      ],
    ]);
  });
});
