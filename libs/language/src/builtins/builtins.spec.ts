import { Column, fromJS } from '../interpreter/Value';
import { build as t } from '../type';
import { builtins } from './builtins';
import { getDefined } from '../utils';

it('concatenates tables', () => {
  expect(
    builtins.concatenate
      .fnValues?.(
        Column.fromNamedValues(
          [fromJS([1, 2, 3]), fromJS(['Hello', 'World', 'Sup'])],
          ['Numbers', 'Strings']
        ),

        Column.fromNamedValues(
          [fromJS([4]), fromJS(['Mate'])],
          ['Numbers', 'Strings']
        )
      )
      ?.getData()
  ).toMatchInlineSnapshot(`
    Array [
      Array [
        1,
        2,
        3,
        4,
      ],
      Array [
        "Hello",
        "World",
        "Sup",
        "Mate",
      ],
    ]
  `);

  const tNumber = (length: number) =>
    t.table({
      length,
      columnNames: ['Hello'],
      columnTypes: [t.number()],
    });

  expect(
    getDefined(builtins.concatenate.functor)(tNumber(1), tNumber(2))
  ).toMatchObject({
    tableLength: 3,
  });
});

it('concatenates lists', () => {
  expect(
    builtins.cat.fnValuesNoAutomap?.([fromJS([1, 2, 3]), fromJS([4, 5, 6])])
  ).toMatchInlineSnapshot(`
    Column {
      "valueNames": null,
      "values": Array [
        Scalar {
          "cardinality": 1,
          "value": 1,
        },
        Scalar {
          "cardinality": 1,
          "value": 2,
        },
        Scalar {
          "cardinality": 1,
          "value": 3,
        },
        Scalar {
          "cardinality": 1,
          "value": 4,
        },
        Scalar {
          "cardinality": 1,
          "value": 5,
        },
        Scalar {
          "cardinality": 1,
          "value": 6,
        },
      ],
    }
  `);

  expect(builtins.cat.fnValuesNoAutomap?.([fromJS(1), fromJS([2, 3])]))
    .toMatchInlineSnapshot(`
    Column {
      "valueNames": null,
      "values": Array [
        Scalar {
          "cardinality": 1,
          "value": 1,
        },
        Scalar {
          "cardinality": 1,
          "value": 2,
        },
        Scalar {
          "cardinality": 1,
          "value": 3,
        },
      ],
    }
  `);

  expect(builtins.cat.fnValuesNoAutomap?.([fromJS([1, 2]), fromJS(3)]))
    .toMatchInlineSnapshot(`
    Column {
      "valueNames": null,
      "values": Array [
        Scalar {
          "cardinality": 1,
          "value": 1,
        },
        Scalar {
          "cardinality": 1,
          "value": 2,
        },
        Scalar {
          "cardinality": 1,
          "value": 3,
        },
      ],
    }
  `);

  expect(builtins.len.fnValuesNoAutomap?.([fromJS(2)])).toMatchInlineSnapshot(`
    Scalar {
      "cardinality": 1,
      "value": 1,
    }
  `);

  expect(builtins.len.fnValuesNoAutomap?.([fromJS([1, 2, 3])]))
    .toMatchInlineSnapshot(`
    Scalar {
      "cardinality": 1,
      "value": 3,
    }
  `);

  expect(builtins.first.fnValuesNoAutomap?.([fromJS(2)]))
    .toMatchInlineSnapshot(`
    Scalar {
      "cardinality": 1,
      "value": 2,
    }
  `);

  expect(builtins.first.fnValuesNoAutomap?.([fromJS([4, 5, 6])]))
    .toMatchInlineSnapshot(`
    Scalar {
      "cardinality": 1,
      "value": 4,
    }
  `);

  expect(builtins.last.fnValuesNoAutomap?.([fromJS(2)])).toMatchInlineSnapshot(`
    Scalar {
      "cardinality": 1,
      "value": 2,
    }
  `);

  expect(builtins.last.fnValuesNoAutomap?.([fromJS([4, 5, 6])]))
    .toMatchInlineSnapshot(`
    Scalar {
      "cardinality": 1,
      "value": 6,
    }
  `);
});
