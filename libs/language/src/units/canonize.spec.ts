import { F, u } from '../utils';
import { canonicalUnitAndValueConversion } from './canonize';

describe('canonize', () => {
  it('canonizes no unit', () => {
    const [units, convert] = canonicalUnitAndValueConversion(null);
    expect(units).toMatchObject([]);
    expect(convert(F(2))).toMatchObject(F(2));
  });

  it('canonizes unknown unit', () => {
    const [units, convert] = canonicalUnitAndValueConversion([
      u('bananas', { known: false }),
    ]);
    expect(units).toMatchObject([u('bananas', { known: false })]);
    expect(convert(F(2))).toMatchObject(F(2));
  });

  it('canonizes known canonical unit', () => {
    const [units, convert] = canonicalUnitAndValueConversion([u('m')]);
    expect(units).toMatchObject([u('m')]);
    expect(convert(F(2))).toMatchObject(F(2));
  });

  it('canonizes known non-canonical unit', () => {
    const [units, convert] = canonicalUnitAndValueConversion([u('foot')]);
    expect(units).toMatchObject([u('meters')]);
    expect(convert(F(2))).toMatchObject(F(2000, 3281));
  });

  it('does not canonize non-scalar units', () => {
    const [units, convert] = canonicalUnitAndValueConversion([u('celsius')]);
    expect(units).toMatchObject([u('celsius')]);
    expect(convert(F(23))).toMatchObject(F(23));
  });

  it('takes into account exponent', () => {
    const [units, convert] = canonicalUnitAndValueConversion([
      u('foot', { exp: -1 }),
    ]);
    expect(units).toMatchObject([u('meters', { exp: -1 })]);
    expect(convert(F(1))).toMatchObject(F(1000, 3281));
  });

  it('takes into account exponent (2)', () => {
    const [units, convert] = canonicalUnitAndValueConversion([
      u('minute', { exp: -1 }),
    ]);
    expect(units).toMatchObject([u('seconds', { exp: -1 })]);
    expect(convert(F(1))).toMatchObject(F(60));
  });
});
