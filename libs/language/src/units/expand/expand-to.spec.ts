import { F, U, u } from '../../utils';
import { expandToCanonicalUnits } from '.';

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
