import { F, u } from '../utils';
import { expandUnitArgs as expandUnits } from './expand';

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
