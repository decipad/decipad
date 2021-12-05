import { F, U } from '../../utils';
import { expandFromCanonicalUnits } from '.';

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
