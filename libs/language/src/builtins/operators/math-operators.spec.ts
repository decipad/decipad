import Fraction from 'fraction.js';
import { build as t } from '../../type';
import { n, l, F } from '../../utils';
import { mathOperators as operators } from './math-operators';

describe('math operators', () => {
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
});
