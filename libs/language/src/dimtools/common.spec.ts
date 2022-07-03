import { zip } from '@decipad/utils';
import { buildType as t } from '..';
import { stringifyResult } from '../result';
import { fromJS, Column } from '../interpreter/Value';
import {
  getCardinality,
  heightenValueDimensionsIfNecessary,
  heightenDimensionsIfNecessary,
} from './common';

it('can get cardinality', () => {
  expect(getCardinality(t.number())).toEqual(1);

  expect(getCardinality(t.column(t.column(t.number(), 2), 2))).toEqual(3);

  expect(getCardinality(t.column(t.column(t.date('month'), 9), 9))).toEqual(3);

  expect(getCardinality(t.column(t.column(t.range(t.number()), 9), 9))).toEqual(
    3
  );

  expect(
    getCardinality(t.row([t.number(), t.column(t.number(), 6)], ['A', 'B']))
  ).toEqual(1);

  expect(
    getCardinality(
      t.table({
        length: 123,
        columnNames: ['A', 'B'],
        columnTypes: [t.number(), t.column(t.number(), 6)],
      })
    )
  ).toEqual(1);
});

describe('heightenValueDimensionsIfNecessary', () => {
  const testNecessary = (
    ...args: Parameters<typeof heightenValueDimensionsIfNecessary>
  ) => {
    const [type, value] = heightenValueDimensionsIfNecessary(...args);

    return zip(type, value).map(([type, value]) =>
      stringifyResult(value.getData(), type)
    );
  };

  it('can heightenValueDimensionsIfNecessary', () => {
    expect(testNecessary([t.number()], [fromJS(1)], [2]))
      .toMatchInlineSnapshot(`
      Array [
        "[ 1 ]",
      ]
    `);
  });

  it('base case (do ñothing)', () => {
    expect(testNecessary([t.column(t.number(), 1)], [fromJS([1])], [2]))
      .toMatchInlineSnapshot(`
        Array [
          "[ 1 ]",
        ]
      `);
    expect(
      testNecessary(
        [t.column(t.column(t.number(), 1), 2)],
        [Column.fromValues([Column.fromValues([fromJS(1)])])],
        [2]
      )
    ).toMatchInlineSnapshot(`
      Array [
        "[ [ 1 ] ]",
      ]
    `);
  });

  it.todo('errors with mismatched dimensions in arguments');
});

describe('heightenDimensionsIfNecessary', () => {
  it('can heightenValueDimensionsIfNecessary', () => {
    expect(heightenDimensionsIfNecessary([t.number()], [2])).toMatchObject([
      {
        columnSize: 1,
        cellType: {
          type: 'number',
        },
      },
    ]);
  });

  it('base case (do ñothing)', () => {
    expect(
      heightenDimensionsIfNecessary([t.column(t.number(), 1)], [2])
    ).toMatchObject([
      {
        columnSize: 1,
        cellType: {
          type: 'number',
        },
      },
    ]);
    expect(
      heightenDimensionsIfNecessary([t.column(t.column(t.number(), 1), 2)], [2])
    ).toMatchObject([
      {
        columnSize: 2,
        cellType: {
          cellType: {
            type: 'number',
          },
        },
      },
    ]);
  });

  it.todo('errors with mismatched dimensions in arguments');
});
