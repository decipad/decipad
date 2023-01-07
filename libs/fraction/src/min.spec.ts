import { min, F } from '.';

test('min', () => {
  expect(min(F(1))).toEqual(F(1));
  expect(min(F(2), N(1))).toEqual(F(1));
  expect(min(F(-2), N(1), N(-3), N(4), N(3))).toEqual(F(-3));
});
