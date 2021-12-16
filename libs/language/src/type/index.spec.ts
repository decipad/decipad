import Fraction from '@decipad/fraction';
import produce from 'immer';

import { AST } from '..';
import { l, u, units } from '../utils';
import { InferError } from './InferError';
import { inverseExponent, setExponent } from './units';
import { Type, build as t } from './index';

const meter = u('meters');
const second = u('seconds');
const cm = u('m', { multiplier: new Fraction(1, 100) });

const invMeter: AST.Unit = inverseExponent(meter);
const invSecond: AST.Unit = inverseExponent(second);

const numberInMeter = t.number([meter]);
const numberInMeterBySecond = t.number([meter, second]);
const numberInMeterPerSecond = t.number([meter, invSecond]);

it('can follow SI rules and style conventions', () => {
  expect(t.number([u('s')]).toString()).toEqual('s');
  expect(t.number([second]).toString()).toEqual('seconds');
  // cm = 0.01m
  expect(t.number([cm]).toString()).toEqual('cm');
  expect(
    t.number([u('meter', { multiplier: new Fraction(1, 100) })]).toString()
  ).toEqual('centimeters');
  expect(t.number([meter, inverseExponent(second)]).toBasicString()).toEqual(
    'meters per second'
  );
  expect(t.number([u('m'), inverseExponent(u('s'))]).toBasicString()).toEqual(
    'm/s'
  );
  expect(t.number([u('meter'), u('banana')]).toBasicString()).toEqual(
    'meters·banana'
  );
  // cm3 = 0.01m3
  const cm3 = t.number([u('m', { multiplier: new Fraction(1, 100), exp: 3n })]);
  expect(cm3.toString()).toEqual('cm³');
  expect(t.number([u('cubicmeter')]).toString()).toEqual('m³');
  expect(t.number([u('lightyear')]).toString()).toEqual('light year');
  expect(t.number([u('ly')]).toString()).toEqual('ly');
  expect(t.number([u('$')]).toString()).toEqual('$');
  expect(
    t.number([u('m'), u('kg'), inverseExponent(u('s'))]).toBasicString()
  ).toEqual('m·kg·s⁻¹');
  expect(t.number(units(cm, cm, cm)).toString()).toEqual('μm³');
});

it.todo('support yotta and zetta');

it('can be stringified', async () => {
  expect(t.number().toString()).toEqual('<number>');
  expect(t.number([meter]).toString()).toEqual('meters');
  expect(t.number(units(meter, second)).toString()).toEqual('meters·second');
  expect(t.number([meter, inverseExponent(second)]).toString()).toEqual(
    'meters per second'
  );

  expect(t.range(t.number()).toString()).toEqual('range of <number>');

  expect(t.date('month').toString()).toEqual('month');

  const table = t.table({
    length: 123,
    columnTypes: [t.number([meter]), t.string()],
    columnNames: ['Col1', 'Col2'],
  });
  expect(table.toString()).toEqual(
    'table (123) { Col1 = meters, Col2 = <string> }'
  );

  const row = t.row([t.number([meter]), t.string()], ['Col1', 'Col2']);
  expect(row.toString()).toEqual('row [ Col1 = meters, Col2 = <string> ]');

  const col = t.column(t.string(), 4);
  expect(col.toString()).toEqual('<string> x 4');

  const nestedCol = await t.column(await t.column(t.string(), 4), 6);
  expect(nestedCol.toString()).toEqual('<string> x 4 x 6');
});

it('can be stringified in basic form', async () => {
  expect(t.funktion().toBasicString()).toEqual('function');
  expect(t.number().toBasicString()).toEqual('number');
  expect(t.number([meter]).toBasicString()).toEqual('meters');
  expect(t.number(units(meter, second)).toBasicString()).toEqual(
    'meters·second'
  );
  expect(t.number([meter, inverseExponent(second)]).toBasicString()).toEqual(
    'meters per second'
  );

  expect(t.range(t.number()).toBasicString()).toEqual('range');

  expect(t.timeQuantity([]).toBasicString()).toEqual('time quantity');

  expect(t.date('month').toBasicString()).toEqual('date(month)');

  const table = await t.table({
    length: 123,
    columnTypes: [t.number([meter]), t.string()],
    columnNames: ['Col1', 'Col2'],
  });
  expect(table.toBasicString()).toEqual('table');

  const row = await t.row([t.number([meter]), t.string()], ['Col1', 'Col2']);
  expect(row.toBasicString()).toEqual('row');

  const col = await t.column(t.string(), 4);
  expect(col.toBasicString()).toEqual('column');

  expect(async () =>
    (await t.number().withErrorCause('')).toBasicString()
  ).toThrow();
});

describe('sameAs', () => {
  it('checks if the types are completely equal', async () => {
    const sameAsItself = (t: Type) => {
      expect(t.sameAs(t)).toEqual(t);
    };

    sameAsItself(t.number());
    sameAsItself(t.string());
    sameAsItself(t.number([meter]));
    sameAsItself(t.number([second, meter]));
    sameAsItself(await t.column(t.number(), 6));
    sameAsItself(
      await t.column(await t.row([t.number(), t.string()], ['A', 'B']), 6)
    );
    sameAsItself(
      await t.table({
        length: 123,
        columnNames: ['A', 'B'],
        columnTypes: [t.number([meter]), await t.column(t.boolean(), 10)],
      })
    );
  });

  it('checks scalar types and lack thereof', async () => {
    expect((await t.number().sameAs(t.string())).errorCause).not.toBeNull();

    expect(
      (await t.number().sameAs(await t.column(t.string(), 1))).errorCause
    ).not.toBeNull();
  });

  const n = (...units: AST.Unit[]) => t.number(units.length > 0 ? units : null);

  it('sameAs checks units', async () => {
    expect(n(meter)).toEqual(numberInMeter);
    expect(n(meter, second)).toEqual(numberInMeterBySecond);

    expect(n(meter).sameAs(n(meter))).toEqual(n(meter));

    // Mismatched units
    expect((await n(meter).sameAs(n(second))).errorCause).toEqual(
      InferError.expectedUnit(units(second), units(meter))
    );
    expect((await n(meter, second).sameAs(n(second))).errorCause).toEqual(
      InferError.expectedUnit(units(second), units(meter, second))
    );
  });

  it('sameAs fills in the gap in two units', () => {
    expect(n(meter).sameAs(n())).toEqual(n(meter));
    expect(n().sameAs(n(meter))).toEqual(n(meter));
  });

  it('checks tables are the same', async () => {
    const table = await t.table({
      length: 123,
      columnNames: ['A', 'B'],
      columnTypes: [t.number([meter]), await t.column(t.boolean(), 10)],
      indexName: 'Table1',
    });

    const getError = async (recipe: (t: Type) => void) =>
      (await table.sameAs(produce(table, recipe))).errorCause;

    expect(
      getError((table) => {
        table.indexName = 'Table2';
      })
    ).not.toBeNull();
    expect(
      getError((table) => {
        table.columnNames?.push('Heyy');
        table.columnTypes?.push(t.number());
      })
    ).not.toBeNull();
    expect(
      getError((table) => {
        table.tableLength = 1234;
      })
    ).not.toBeNull();

    // Unknown lengths should be fine
    expect(
      getError((table) => {
        table.tableLength = 'unknown';
      })
    ).toBeNull();

    // Column comparisons are done with sameAs
    expect(
      getError((table) => {
        table.node = l('A different source node should not change the outcome');
      })
    ).toBeNull();
  });
});

describe('Type.combine', () => {
  it('returns the last type', () => {
    expect(Type.combine(t.number(), t.string())).toEqual(t.string());
  });

  it('returns any error in the args', async () => {
    const badType = await t.impossible('');
    expect(Type.combine(t.number(), badType)).toEqual(badType);
    expect(Type.combine(badType, t.number())).toEqual(badType);
  });
});

describe('new columns and tables', () => {
  it('Can reduce one dimension off the top', async () => {
    expect((await t.column(t.string(), 3)).reduced()).toEqual(t.string());
    expect(
      (await t.column(await t.column(t.string(), 3), 1)).reduced()
    ).toEqual(t.column(t.string(), 3));

    expect((await t.string().reduced()).errorCause).not.toBeNull();
    expect(
      (
        await (
          await t.table({
            length: 1,
            columnNames: ['A'],
            columnTypes: [t.number()],
          })
        ).reduced()
      ).errorCause
    ).not.toBeNull();

    expect(
      (await (await t.row([t.string()], ['X'])).reduced()).errorCause
    ).not.toBeNull();
  });

  it('can have unknown lengths', async () => {
    expect(
      (await t.column(t.string(), 'unknown'))
        .sameAs(await t.column(t.string(), 3))
        .toString()
    ).toMatchInlineSnapshot(`"<string> x unknown"`);
    expect(
      (await t.column(t.string(), 3))
        .sameAs(await t.column(t.string(), 'unknown'))
        .toString()
    ).toMatchInlineSnapshot(`"<string> x 3"`);

    const fixedTable = await t.table({
      length: 3,
      columnTypes: [t.string()],
      columnNames: ['Hi'],
    });
    const unknownLengthTable = await t.table({
      length: 'unknown',
      columnTypes: [t.string()],
      columnNames: ['Hi'],
    });
    expect(
      (await unknownLengthTable.sameAs(fixedTable)).tableLength
    ).toMatchInlineSnapshot(`"unknown"`);
    expect(
      (await fixedTable.sameAs(unknownLengthTable)).tableLength
    ).toMatchInlineSnapshot(`3`);
  });
});

describe('Impossible types', () => {
  it('returns an impossible type', async () => {
    const type = t.string();

    expect((await type.isScalar('boolean')).errorCause).toEqual(
      InferError.expectedButGot(t.boolean(), t.string())
    );

    const differentType = t.number();
    expect((await type.sameAs(differentType)).errorCause).toEqual(
      InferError.expectedButGot(t.number(), t.string())
    );
  });

  it('propagates impossibility', async () => {
    const imp = await t.impossible('imp 1');
    const imp2 = await t.impossible('imp 2');

    expect(imp.sameAs(imp2)).toEqual(imp);
    expect(t.number().sameAs(imp2)).toEqual(imp2);

    expect(imp.isScalar('string')).toEqual(imp);

    expect(imp.multiplyUnit(units(meter))).toEqual(imp);
    expect(imp.divideUnit(units(meter))).toEqual(imp);

    expect(imp.withErrorCause('ignored different error')).toEqual(imp);
  });
});

describe('divideUnit', () => {
  it('divides units', () => {
    expect(t.number([meter]).divideUnit(units(second))).toEqual(
      numberInMeterPerSecond
    );
  });

  it('exponentiates units', () => {
    expect(t.number([invSecond]).divideUnit(units(second))).toEqual(
      t.number([setExponent(second, -2n)])
    );

    expect(
      t.number([setExponent(second, -2n)]).divideUnit(units(second))
    ).toEqual(t.number([setExponent(second, -3n)]));
  });

  it('exponentiation that results in 0-exponent eliminates the unit', () => {
    expect(t.number([meter]).divideUnit(units(meter))).toEqual(t.number());
  });

  it('divides units even further', async () => {
    expect(
      (await t.number([meter, invSecond]).divideUnit(units(u('USD')))).unit
    ).toEqual(
      units(
        setExponent(u('USD'), -1n), // first because of sort
        meter,
        invSecond
      )
    );
  });

  it('maintains units when one of the operands is unitless', () => {
    expect(t.number([meter]).divideUnit(null)).toEqual(t.number([meter]));
    expect(t.number().divideUnit(units(invMeter))).toEqual(t.number([meter]));
  });
});

describe('multiplyUnit', () => {
  it('multiplies units', () => {
    expect(numberInMeterPerSecond.multiplyUnit(units(second))).toEqual(
      t.number([meter])
    );
  });

  it('when one of the numbers has no unit, the other unit prevails', () => {
    expect(t.number(units(meter, second)).multiplyUnit(null)).toEqual(
      t.number(units(meter, second))
    );
    expect(t.number().multiplyUnit(units(meter, second))).toEqual(
      t.number(units(meter, second))
    );
  });

  it('eliminates units that are opposite on both sides', () => {
    expect(
      t.number([invMeter, invSecond]).multiplyUnit(units(meter, second))
    ).toEqual(t.number());
  });
});

describe('ranges', () => {
  it('types can check rangeness', () => {
    const ranged = t.number().isRange();

    expect(ranged).toEqual(t.number().expected('range'));
  });

  it('rangeness is checked with sameAs', async () => {
    const nrange = t.range(t.number());
    const srange = t.range(t.string());

    expect(nrange.sameAs(nrange)).toEqual(nrange);

    expect((await nrange.sameAs(srange)).errorCause).toEqual(
      InferError.expectedButGot(t.string(), t.number())
    );

    expect((await nrange.sameAs(t.number())).errorCause).toEqual(
      InferError.expectedButGot(t.number(), nrange)
    );

    expect((await t.number().sameAs(nrange)).errorCause).toEqual(
      InferError.expectedButGot(nrange, t.number())
    );
  });
});

describe('dates', () => {
  const month = t.date('month');
  const day = t.date('day');

  it('can be checked', () => {
    expect(month.isDate('month')).toEqual(month);

    expect(month.isDate('day')).toEqual(month.expected(t.date('day')));

    expect(day.isDate('month')).toEqual(day.expected(t.date('month')));

    expect(t.number().isDate('month')).toEqual(
      t.number().expected(t.date('month'))
    );
  });

  it('can be checked without specificity', () => {
    expect(day.isDate()).toEqual(day);
  });

  it('can be compared with other types', () => {
    expect(month.sameAs(month)).toEqual(month);

    // Differing dateness
    expect(t.number().sameAs(day)).toEqual(t.number().expected(day));

    expect(day.sameAs(t.number())).toEqual(day.expected(t.number()));

    // Differing specificity
    expect(month.sameAs(day)).toEqual(month.expected(day));

    expect(month.sameAs(day)).toEqual(month.sameAs(day));
  });
});

it('time quantities', async () => {
  const q = t.timeQuantity(['quarter', 'month']);
  expect(q.timeUnits).toEqual(['quarter', 'month']);

  expect(q.isTimeQuantity()).toEqual(q);

  expect((await t.number().isTimeQuantity()).errorCause).not.toBeNull();
});
