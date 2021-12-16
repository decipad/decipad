import { Column, fromJS } from '../../interpreter/Value';
import { build as t } from '../../type';
import { U } from '../../utils';
import { listOperators as operators } from './list-operators';

describe('list operators', () => {
  it('concatenates lists', async () => {
    expect(
      (
        await operators.cat.fnValuesNoAutomap!([
          fromJS([1, 2, 3]),
          fromJS([4, 5, 6]),
        ])
      ).getData()
    ).toMatchInlineSnapshot(`
          Array [
            Fraction(1),
            Fraction(2),
            Fraction(3),
            Fraction(4),
            Fraction(5),
            Fraction(6),
          ]
      `);

    expect(
      (
        await operators.cat.fnValuesNoAutomap!([fromJS(1), fromJS([2, 3])])
      ).getData()
    ).toMatchInlineSnapshot(`
          Array [
            Fraction(1),
            Fraction(2),
            Fraction(3),
          ]
      `);

    expect(
      (
        await operators.cat.fnValuesNoAutomap!([fromJS([1, 2]), fromJS(3)])
      ).getData()
    ).toMatchInlineSnapshot(`
          Array [
            Fraction(1),
            Fraction(2),
            Fraction(3),
          ]
      `);
  });

  it('calculates columns and scalar lengths', async () => {
    expect(operators.len.functorNoAutomap?.([t.number()])).toMatchObject(
      t.number()
    );

    expect(operators.len.fnValuesNoAutomap?.([fromJS(2)]))
      .toMatchInlineSnapshot(`
          FractionValue {
            "value": Fraction(1),
          }
      `);

    expect(
      operators.len.functorNoAutomap?.([await t.column(t.number(), 3)])
    ).toMatchObject(t.number());

    expect(operators.len.fnValuesNoAutomap?.([fromJS([1, 2, 3])]))
      .toMatchInlineSnapshot(`
          FractionValue {
            "value": Fraction(3),
          }
      `);
  });

  it('retrieves the first element of a list', () => {
    expect(operators.first.fnValuesNoAutomap?.([fromJS(2)]))
      .toMatchInlineSnapshot(`
          FractionValue {
            "value": Fraction(2),
          }
      `);

    expect(operators.first.fnValuesNoAutomap?.([fromJS([4, 5, 6])]))
      .toMatchInlineSnapshot(`
          FractionValue {
            "value": Fraction(4),
          }
      `);
  });

  it('retrieves the last element of a list', () => {
    expect(operators.last.fnValuesNoAutomap?.([fromJS(2)]))
      .toMatchInlineSnapshot(`
          FractionValue {
            "value": Fraction(2),
          }
      `);

    expect(operators.last.fnValuesNoAutomap?.([fromJS([4, 5, 6])]))
      .toMatchInlineSnapshot(`
          FractionValue {
            "value": Fraction(6),
          }
      `);
  });

  it('count: counts the number of elements in a list', () => {
    expect(
      operators.count.functorNoAutomap!([t.column(t.number(), 3)])
    ).toMatchObject(t.number());

    expect(operators.countif.fnValuesNoAutomap?.([fromJS([1, 2, 3])]))
      .toMatchInlineSnapshot(`
          FractionValue {
            "value": Fraction(3),
          }
      `);
  });

  it('countif: counts the true elements in a list', async () => {
    expect(
      await operators.countif.functorNoAutomap!([t.column(t.boolean(), 3)])
    ).toMatchObject(t.number());

    expect(operators.countif.fnValuesNoAutomap?.([fromJS([true, false, true])]))
      .toMatchInlineSnapshot(`
          FractionValue {
            "value": Fraction(2),
          }
      `);
  });

  it('sorts a list', async () => {
    expect(
      operators.sort.functorNoAutomap!([t.column(t.number(U('bananas')), 3)])
    ).toMatchObject(t.column(t.number(U('bananas')), 3));

    expect(
      (await operators.sort.fnValuesNoAutomap!([fromJS([2, 3, 1])])).getData()
    ).toMatchInlineSnapshot(`
      Array [
        Fraction(1),
        Fraction(2),
        Fraction(3),
      ]
    `);
  });

  it('uniques list', async () => {
    expect(
      operators.unique.functorNoAutomap!([t.column(t.number(U('bananas')), 3)])
    ).toMatchObject(t.column(t.number(U('bananas')), 'unknown'));

    expect(
      (
        await operators.unique.fnValuesNoAutomap!([fromJS([1, 3, 2, 1, 3, 4])])
      ).getData()
    ).toMatchInlineSnapshot(`
      Array [
        Fraction(1),
        Fraction(2),
        Fraction(3),
        Fraction(4),
      ]
    `);
  });

  it('reverses a list', async () => {
    const columnType = t.column(t.number(U('bananas')), 3);
    expect(operators.reverse.functorNoAutomap!([columnType])).toMatchObject(
      columnType
    );

    expect(
      (
        await operators.reverse.fnValuesNoAutomap!(
          [fromJS([1, 2, 3])],
          [columnType]
        )
      ).getData()
    ).toMatchInlineSnapshot(`
      Array [
        Fraction(3),
        Fraction(2),
        Fraction(1),
      ]
    `);
  });

  it('reverses a table', async () => {
    const table = t.table({
      length: 3,
      columnNames: ['indexcolumn'],
      columnTypes: [t.number(U('bananas'))],
    });
    expect(operators.reverse.functorNoAutomap!([table])).toMatchObject(table);

    const tableValue = Column.fromValues([
      fromJS([1, 2, 3]),
      fromJS([6, 4, 5]),
    ]);
    expect(
      (
        await operators.reverse.fnValuesNoAutomap!([tableValue], [table])
      ).getData()
    ).toMatchInlineSnapshot(`
      Array [
        Array [
          Fraction(3),
          Fraction(2),
          Fraction(1),
        ],
        Array [
          Fraction(5),
          Fraction(4),
          Fraction(6),
        ],
      ]
    `);
  });
});
