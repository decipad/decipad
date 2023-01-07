import { max, F } from '.';

test('max', () => {
  expect(max(F(1))).toEqual(F(1));
  expect(max(F(2), N(1))).toEqual(F(2));
  expect(max(F(-2), N(1), N(-3), N(4), N(3))).toEqual(F(4));
});
