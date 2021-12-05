import { F, U, u } from '../../utils';
import { expandUnits } from '.';

describe('expand', () => {
  it('expands unknown unit to the same unit and value', () => {
    const [resultUnits, convert] = expandUnits(U('bananas', { known: false }));
    expect(resultUnits).toMatchObject(U('bananas', { known: false }));
    expect(convert(F(2))).toMatchObject(F(2));
  });

  it('expands known unit to the same unit and value', () => {
    const [resultUnits, convert] = expandUnits(U('watts'));
    expect(resultUnits).toMatchObject(
      U([u('grams'), u('meters', { exp: 2 }), u('seconds', { exp: -3 })])
    );
    expect(convert(F(2))).toMatchObject(F(2000));
  });

  it('expands known unit to the same unit and value (2)', () => {
    const [resultUnits, convert] = expandUnits(
      U('watts', { multiplier: 1000 })
    );
    expect(resultUnits).toMatchObject(
      U([u('grams'), u('meters', { exp: 2 }), u('seconds', { exp: -3 })])
    );
    expect(convert(F(2))).toMatchObject(F(2000000));
  });

  it('expands known negative exp unit to the same unit and value (2)', () => {
    const [resultUnits, convert] = expandUnits(U('second', { exp: -1 }));
    expect(resultUnits).toMatchObject(U('seconds', { exp: -1 }));
    expect(convert(F(2))).toMatchObject(F(2));
  });

  it('expands known and unknown negative exp units to the same units and value (1)', () => {
    const [resultUnits, convert] = expandUnits(
      U([u('bananas'), u('second', { exp: -1 })])
    );
    expect(resultUnits).toMatchObject(
      U([u('bananas'), u('seconds', { exp: -1 })])
    );
    expect(convert(F(2))).toMatchObject(F(2));
  });

  it('expands known and unknown negative exp units to the same units and value (2)', () => {
    const [resultUnits, convert] = expandUnits(
      U([u('bananas'), u('second', { exp: -1, multiplier: 0.001 })])
    );
    expect(resultUnits).toMatchObject(
      U([u('bananas'), u('seconds', { exp: -1, multiplier: 0.001 })])
    );
    expect(convert(F(2))).toMatchObject(F(2));
  });

  it('expands known exp units to the same units and value', () => {
    const [resultUnits, convert] = expandUnits(
      U([
        u('watt'), // grams.m^2.s^-3
        u('hour'),
      ])
    );
    expect(resultUnits).toMatchObject(
      U([
        u('grams'),
        u('hours'),
        u('meters', { exp: 2 }),
        u('seconds', { exp: -3 }),
      ])
    );
    expect(convert(F(2))).toMatchObject(F(2000));
  });

  it('expands unknown unit with exp and multiplier to the same units and value', () => {
    const [resultUnits, convert] = expandUnits(
      U('bananas', { exp: 2, multiplier: 100 })
    );
    expect(resultUnits).toMatchObject(
      U('bananas', { exp: 2, multiplier: 100 })
    );
    expect(convert(F(2))).toMatchObject(F(2));
  });

  it('expands known unit with exp and multiplier to the same units and value', () => {
    const [resultUnits, convert] = expandUnits(
      U([u('meters', { exp: 2, multiplier: 0.001 })])
    );
    expect(resultUnits).toMatchObject(
      U('meters', { exp: 2, multiplier: 0.001 })
    );
    expect(convert(F(2))).toMatchObject(F(2));
  });
});
