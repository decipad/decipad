import { F, U, u } from '../utils';
import {
  expandUnitArgs as expandUnits,
  expandToCanonicalUnits,
  expandFromCanonicalUnits,
} from './expand';

describe('expand', () => {
  it('expands unknown unit to the same unit and value', () => {
    const [resultUnits, convert] = expandUnits([
      u('bananas', { known: false }),
    ]);
    expect(resultUnits).toMatchObject([u('bananas', { known: false })]);
    expect(convert(F(2))).toMatchObject(F(2));
  });

  it('expands known unit to the same unit and value', () => {
    const [resultUnits, convert] = expandUnits([u('watts')]);
    expect(resultUnits).toMatchObject([
      u('grams'),
      u('meters', { exp: 2 }),
      u('seconds', { exp: -3 }),
    ]);
    expect(convert(F(2))).toMatchObject(F(2000));
  });

  it('expands known unit to the same unit and value (2)', () => {
    const [resultUnits, convert] = expandUnits([
      u('watts', { multiplier: 1000 }),
    ]);
    expect(resultUnits).toMatchObject([
      u('grams'),
      u('meters', { exp: 2 }),
      u('seconds', { exp: -3 }),
    ]);
    expect(convert(F(2))).toMatchObject(F(2000000));
  });

  it('expands known negative exp unit to the same unit and value (2)', () => {
    const [resultUnits, convert] = expandUnits([u('second', { exp: -1 })]);
    expect(resultUnits).toMatchObject([u('seconds', { exp: -1 })]);
    expect(convert(F(2))).toMatchObject(F(2));
  });

  it('expands known and unknown negative exp units to the same units and value (1)', () => {
    const [resultUnits, convert] = expandUnits([
      u('bananas'),
      u('second', { exp: -1 }),
    ]);
    expect(resultUnits).toMatchObject([
      u('bananas'),
      u('seconds', { exp: -1 }),
    ]);
    expect(convert(F(2))).toMatchObject(F(2));
  });

  it('expands known and unknown negative exp units to the same units and value (2)', () => {
    const [resultUnits, convert] = expandUnits([
      u('bananas'),
      u('second', { exp: -1, multiplier: 0.001 }),
    ]);
    expect(resultUnits).toMatchObject([
      u('bananas'),
      u('seconds', { exp: -1, multiplier: 0.001 }),
    ]);
    expect(convert(F(2))).toMatchObject(F(2));
  });

  it('expands known exp units to the same units and value', () => {
    const [resultUnits, convert] = expandUnits([
      u('watt'), // grams.m^2.s^-3
      u('hour'),
    ]);
    expect(resultUnits).toMatchObject([
      u('grams'),
      u('hours'),
      u('meters', { exp: 2 }),
      u('seconds', { exp: -3 }),
    ]);
    expect(convert(F(2))).toMatchObject(F(2000));
  });

  it('expands unknown unit with exp and multiplier to the same units and value', () => {
    const [resultUnits, convert] = expandUnits([
      u('bananas', { exp: 2, multiplier: 100 }),
    ]);
    expect(resultUnits).toMatchObject([
      u('bananas', { exp: 2, multiplier: 100 }),
    ]);
    expect(convert(F(2))).toMatchObject(F(2));
  });

  it('expands known unit with exp and multiplier to the same units and value', () => {
    const [resultUnits, convert] = expandUnits([
      u('meters', { exp: 2, multiplier: 0.001 }),
    ]);
    expect(resultUnits).toMatchObject([
      u('meters', { exp: 2, multiplier: 0.001 }),
    ]);
    expect(convert(F(2))).toMatchObject(F(2));
  });
});

describe('expand to canonical units', () => {
  it('expands to simple unknown unit with exp and multiplier', () => {
    const [resultUnits, convert] = expandToCanonicalUnits(
      U('bananas', { exp: 2, multiplier: 100 })
    );
    expect(resultUnits).toMatchObject(U('bananas', { exp: 2 }));
    expect(convert(F(2))).toMatchObject(F(20000));
  });

  it('expands to simple known and standard unit with exp and multiplier', () => {
    const [resultUnits, convert] = expandToCanonicalUnits(
      U('meters', { exp: 2, multiplier: 100 })
    );
    expect(resultUnits).toMatchObject(U('meters', { exp: 2 }));
    expect(convert(F(2))).toMatchObject(F(20000));
  });

  it('expands to simple known and non-standard unit with no exp or multiplier', () => {
    const [resultUnits, convert] = expandToCanonicalUnits(U('feet'));
    expect(resultUnits).toMatchObject(U('meter'));
    expect(convert(F(2))).toMatchObject(F(2000, 3281));
  });

  it('expands to simple known and non-standard unit with multiplier and no exp', () => {
    const [resultUnits, convert] = expandToCanonicalUnits(
      U('feet', { multiplier: 100 })
    );
    expect(resultUnits).toMatchObject(U('meter'));
    expect(convert(F(2))).toMatchObject(F(200000, 3281));
  });

  it('expands to simple known and non-standard unit with exp and no multiplier', () => {
    const [resultUnits, convert] = expandToCanonicalUnits(
      U('feet', { exp: 2 })
    );
    expect(resultUnits).toMatchObject(U('meter', { exp: 2 }));
    expect(convert(F(2))).toMatchObject(F(2000000, 10764961));
  });

  it('expands to simple known and non-standard unit with exp and multiplier', () => {
    const [resultUnits, convert] = expandToCanonicalUnits(
      U('feet', { exp: 2, multiplier: 100 })
    );
    expect(resultUnits).toMatchObject(U('meter', { exp: 2 }));
    expect(convert(F(2))).toMatchObject(F(20000000000, 10764961));
  });

  it('expands non-scalar unit', () => {
    const [resultUnits, convert] = expandToCanonicalUnits(U('celsius'));
    expect(resultUnits).toMatchObject(U('kelvin'));
    expect(convert(F(2))).toMatchObject(F(27515, 100));
  });

  it('expands to expandable (but standard) units', () => {
    const [resultUnits, convert] = expandToCanonicalUnits(U('atmosphere'));
    expect(resultUnits).toMatchObject(
      U([u('grams'), u('meters', { exp: -1 }), u('seconds', { exp: -2 })])
    );
    expect(convert(F(2))).toMatchObject(F(2 * 1000 * 101325));
  });
});

describe('expand from canonical units', () => {
  it('expands from simple known unit with exp and multiplier', () => {
    const [resultUnits, convert] = expandFromCanonicalUnits(
      U('bananas', { exp: 2, multiplier: 100, known: false })
    );
    expect(resultUnits).toMatchObject(
      U('bananas', { exp: 2, multiplier: 100, known: false })
    );
    expect(convert(F(20000))).toMatchObject(F(2));
  });

  it('expands from simple known and standard unit with exp and multiplier', () => {
    const [resultUnits, convert] = expandFromCanonicalUnits(
      U('meters', { exp: 2, multiplier: 100 })
    );
    expect(resultUnits).toMatchObject(U('meters', { exp: 2, multiplier: 100 }));
    expect(convert(F(20000))).toMatchObject(F(2));
  });

  it('expands from simple known and non-standard unit with no exp or multiplier', () => {
    const [resultUnits, convert] = expandFromCanonicalUnits(U('feet'));
    expect(resultUnits).toMatchObject(U('feet'));
    expect(convert(F(2))).toMatchObject(F(3281, 500));
  });

  it('expands from simple known and non-standard unit with multiplier and no exp', () => {
    const [resultUnits, convert] = expandFromCanonicalUnits(
      U('feet', { multiplier: 100 })
    );
    expect(resultUnits).toMatchObject(U('feet', { multiplier: 100 }));
    expect(convert(F(200000, 3281))).toMatchObject(F(2));
  });

  it('expands from simple known and non-standard unit with exp and no multiplier', () => {
    const [resultUnits, convert] = expandFromCanonicalUnits(
      U('feet', { exp: 2 })
    );
    expect(resultUnits).toMatchObject(U('feet', { exp: 2 }));
    expect(convert(F(2000000, 10764961))).toMatchObject(F(2));
  });

  it('expands from simple known and non-standard unit with exp and multiplier', () => {
    const [resultUnits, convert] = expandFromCanonicalUnits(
      U('feet', { exp: 2, multiplier: 100 })
    );
    expect(resultUnits).toMatchObject(U('feet', { exp: 2, multiplier: 100 }));
    expect(convert(F(20000000000, 10764961))).toMatchObject(F(2));
  });

  it('expands from non-scalar unit', () => {
    const [resultUnits, convert] = expandFromCanonicalUnits(U('celsius'));
    expect(resultUnits).toMatchObject(U('celsius'));
    expect(convert(F(27515, 100))).toMatchObject(F(2));
  });

  it('expands from expandable (but standard) units', () => {
    const [resultUnits, convert] = expandFromCanonicalUnits(U('atmosphere'));
    expect(resultUnits).toMatchObject(U('atmosphere'));
    expect(convert(F(2 * 1000 * 101325))).toMatchObject(F(2));
  });
});
