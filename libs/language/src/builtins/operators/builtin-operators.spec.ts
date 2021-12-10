import Fraction from 'fraction.js';
import {
  Column,
  fromJS,
  Date as LanguageDate,
  Range,
} from '../../interpreter/Value';
import { build as t } from '../../type';
import { n, l, F } from '../../utils';
import { operators } from '.';

it('concatenates tables', () => {
  expect(
    operators.concatenate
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
        Fraction(1),
        Fraction(2),
        Fraction(3),
        Fraction(4),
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
    operators.concatenate.functor?.([tNumber(1), tNumber(2)])
  ).toMatchObject({
    tableLength: 3,
  });
});

it('looks things up', () => {
  const tableType = t.table({
    length: 123,
    columnNames: ['Index', 'Value'],
    columnTypes: [t.string(), t.number()],
  });
  const tableValue = Column.fromNamedValues(
    [fromJS(['The Thing']), fromJS([12345])],
    ['Index', 'Value']
  );
  const { functor, fnValues } = operators.lookup;

  expect(functor?.([tableType, t.string()]).toString()).toMatchInlineSnapshot(
    `"row [ Index = <string>, Value = <number> ]"`
  );
  expect(fnValues?.(tableValue, fromJS('The Thing')).getData()).toEqual([
    'The Thing',
    { d: 1, n: 12345, s: 1 },
  ]);
  expect(() =>
    fnValues?.(tableValue, fromJS('Not found'))
  ).toThrowErrorMatchingInlineSnapshot(
    `"Could not find row by index \\"Not found\\""`
  );
});

it('concatenates lists', () => {
  expect(
    operators.cat
      .fnValuesNoAutomap?.([fromJS([1, 2, 3]), fromJS([4, 5, 6])])
      .getData()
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
    operators.cat.fnValuesNoAutomap?.([fromJS(1), fromJS([2, 3])]).getData()
  ).toMatchInlineSnapshot(`
    Array [
      Fraction(1),
      Fraction(2),
      Fraction(3),
    ]
  `);

  expect(
    operators.cat.fnValuesNoAutomap?.([fromJS([1, 2]), fromJS(3)]).getData()
  ).toMatchInlineSnapshot(`
    Array [
      Fraction(1),
      Fraction(2),
      Fraction(3),
    ]
  `);
});

it('calculates columns and scalar lengths', () => {
  expect(operators.len.functorNoAutomap?.([t.number()])).toMatchObject(
    t.number()
  );

  expect(operators.len.fnValuesNoAutomap?.([fromJS(2)])).toMatchInlineSnapshot(`
    FractionValue {
      "value": Fraction(1),
    }
  `);

  expect(
    operators.len.functorNoAutomap?.([t.column(t.number(), 3)])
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

it('countif: counts the true elements in a list', () => {
  expect(
    operators.countif.functorNoAutomap!([t.column(t.boolean(), 3)])
  ).toMatchObject(t.number());

  expect(operators.countif.fnValuesNoAutomap?.([fromJS([true, false, true])]))
    .toMatchInlineSnapshot(`
    FractionValue {
      "value": Fraction(2),
    }
  `);
});

it('knows whether a range contains a value', () => {
  expect(
    operators.contains.fnValues?.(
      new Range({ start: fromJS(1), end: fromJS(2) }),
      fromJS(1)
    )
  ).toMatchInlineSnapshot(`
    BooleanValue {
      "value": true,
    }
  `);

  expect(
    operators.contains.fnValues?.(
      new Range({ start: fromJS(1), end: fromJS(2) }),
      fromJS(3)
    )
  ).toMatchInlineSnapshot(`
    BooleanValue {
      "value": false,
    }
  `);

  expect(
    operators.contains.fnValues?.(
      new LanguageDate(new Date('2021-01-01').getTime(), 'month'),
      new LanguageDate(new Date('2021-01-31').getTime(), 'day')
    )
  ).toMatchInlineSnapshot(`
    BooleanValue {
      "value": true,
    }
  `);

  expect(
    operators.contains.fnValues?.(
      new LanguageDate(new Date('2021-01-01').getTime(), 'day'),
      new LanguageDate(new Date('2021-01-31').getTime(), 'month')
    )
  ).toMatchInlineSnapshot(`
    BooleanValue {
      "value": false,
    }
  `);
});

it('rounds a number', () => {
  expect(operators.round.fn?.(F(1.127), F(2)).valueOf()).toBe(1.13);
  expect(operators.round.fn?.(F(112.7), F(0)).valueOf()).toBe(113);
});

it('calculates sqrt', () => {
  expect(operators.sqrt.fn?.(new Fraction(4))).toMatchObject({
    d: 1,
    n: 2,
    s: 1,
  });
});

it("calculates a number's ln", () => {
  expect(operators.ln.fn?.(Math.E)).toBe(1);
});

it('negates a boolean', () => {
  expect(operators['!'].functor?.([t.boolean(), t.boolean()])).toMatchObject(
    t.boolean()
  );
  expect(operators['!'].fn?.(true)).toBe(false);
  expect(operators['!'].fn?.(false)).toBe(true);
});

it('ands two booleans', () => {
  expect(operators['&&'].functor?.([t.boolean(), t.boolean()])).toMatchObject(
    t.boolean()
  );
  expect(operators['&&'].fn?.(true, true)).toBe(true);
  expect(operators['&&'].fn?.(false, true)).toBe(false);
});

it('exponentiates number with unit', () => {
  expect(
    operators['**'].functor?.(
      [
        t.number([{ unit: 'meters', exp: 1, multiplier: 1, known: false }]),
        t.number(),
      ],

      [l(1), l(2)]
    )
  ).toMatchObject(
    t.number([{ unit: 'meters', exp: 2, multiplier: 1, known: false }])
  );

  expect(
    operators['**'].functor?.(
      [
        t.number([{ unit: 'meters', exp: 1, multiplier: 1, known: false }]),
        t.number(),
      ],

      [l(1), l('hey')]
    )
  ).toMatchObject(t.impossible('exponent value must be a literal number'));

  expect(
    operators['**'].functor?.(
      [
        t.number([{ unit: 'meters', exp: 1, multiplier: 1, known: false }]),
        t.number(),
      ],

      [
        l(1),
        n('function-call', n('funcref', '+'), n('argument-list', l(2), l(2))),
      ]
    )
  ).toMatchObject(t.impossible('exponent value must be a literal number'));
});
