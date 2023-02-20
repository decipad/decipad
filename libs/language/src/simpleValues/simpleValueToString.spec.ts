import { decilang } from '../parser';
import { SimplisticValue } from './common';
import { simpleValueToString } from './simpleValueToString';

it('turns a simplistic value AST into a string', () => {
  expect(
    simpleValueToString(decilang<SimplisticValue>`1 meter`)
  ).toMatchInlineSnapshot(`"1 meter"`);

  expect(
    simpleValueToString(decilang<SimplisticValue>`10%`)
  ).toMatchInlineSnapshot(`"10%"`);

  expect(
    simpleValueToString(decilang<SimplisticValue>`$10`)
  ).toMatchInlineSnapshot(`"$ 10"`);

  expect(
    simpleValueToString(decilang<SimplisticValue>`10 usdollar`)
  ).toMatchInlineSnapshot(`"10 usdollar"`);
});

it('supports complex units', () => {
  expect(
    simpleValueToString(decilang<SimplisticValue>`1 meter second`)
  ).toMatchInlineSnapshot(`"1 meter second"`);

  expect(
    simpleValueToString(decilang<SimplisticValue>`1 meter / second`)
  ).toMatchInlineSnapshot(`"1 meter / second"`);

  expect(
    simpleValueToString(decilang<SimplisticValue>`1 meter ** 2`)
  ).toMatchInlineSnapshot(`"1 meter ** 2"`);

  expect(
    simpleValueToString(decilang<SimplisticValue>`1 TODO / meter ** 2`)
  ).toMatchInlineSnapshot(`"1 TODO / meter ** 2"`);

  expect(
    simpleValueToString(decilang<SimplisticValue>`1 meter ** 2 / USD`)
  ).toMatchInlineSnapshot(`"1 meter ** 2 / USD"`);
});
