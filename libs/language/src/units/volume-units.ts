import { identity, invert } from '../utils';
import { UnitOfMeasure } from './known-units';

const oneGallon = 454_609;

type Converter = UnitOfMeasure['toBaseQuantity'];

const liters: Converter = (liters) => liters.div(1_000);
const ton: Converter = (x) => x.mul(99_108_963_072).div(1e11);
const cup: Converter = (cup) => cup.mul(250).div(1_000_000);
const tablespoon: Converter = (x) => x.mul(15).div(1_000_000);
const ounce: Converter = (x) => x.mul(284_130_625).div(1e13);
const pint: Converter = (x) => x.mul(56_826_125).div(1e11);
const teaspoon: Converter = (x) => x.mul(5).div(1_000_000);
const pinch: Converter = (x) => x.mul(5).div(1_000_000).div(16);
const dash: Converter = (x) => x.mul(5).div(1_000_000).div(16).div(2);
const barrel: Converter = (x) => x.mul(16_365_924).div(1e8);
const gallon: Converter = (x) => x.mul(oneGallon).div(1e8);
const bushel: Converter = (x) => x.mul(oneGallon).div(1e8).mul(8);
const bucket: Converter = (x) => x.mul(oneGallon).div(1e8).mul(4);
const acrefoot: Converter = (x) => x.mul(123_348_183_754_752).div(1e14);

export const units: UnitOfMeasure[] = [
  {
    name: 'cubicmeter',
    baseQuantity: 'volume',
    abbreviations: ['m3', 'm³'],
    pretty: (n) => `${n} m³`,
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 0.001 m3
    name: 'liter',
    baseQuantity: 'volume',
    toBaseQuantity: liters,
    fromBaseQuantity: invert(liters),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 0.99108963072 m3
    name: 'ton',
    baseQuantity: 'volume',
    toBaseQuantity: ton,
    fromBaseQuantity: invert(ton),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡  250.0×10−6 m3
    name: 'cup',
    baseQuantity: 'volume',
    toBaseQuantity: cup,
    fromBaseQuantity: invert(cup),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡  15×10−6 m3
    name: 'tablespoon',
    baseQuantity: 'volume',
    abbreviations: ['tbsp'],
    toBaseQuantity: tablespoon,
    fromBaseQuantity: invert(tablespoon),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 28.4130625×10e−6 m3
    name: 'ounce',
    baseQuantity: 'volume',
    abbreviations: ['floz'],
    toBaseQuantity: ounce,
    fromBaseQuantity: invert(ounce),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // = 568.26125×10−6 m3
    name: 'pint',
    baseQuantity: 'volume',
    toBaseQuantity: pint,
    fromBaseQuantity: invert(pint),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡  5×10−6 m3
    name: 'teaspoon',
    baseQuantity: 'volume',
    abbreviations: ['tsp'],
    toBaseQuantity: teaspoon,
    fromBaseQuantity: invert(teaspoon),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 1/16 tsp
    name: 'pinch',
    baseQuantity: 'volume',
    toBaseQuantity: pinch,
    fromBaseQuantity: invert(pinch),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 1/2 pinch
    name: 'dash',
    baseQuantity: 'volume',
    toBaseQuantity: dash,
    fromBaseQuantity: invert(dash),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // = 0.16365924 m3
    name: 'barrel',
    baseQuantity: 'volume',
    abbreviations: ['bl'],
    toBaseQuantity: barrel,
    fromBaseQuantity: invert(barrel),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 4.54609×10−3 m3
    name: 'gallon',
    baseQuantity: 'volume',
    abbreviations: ['gal'],
    toBaseQuantity: gallon,
    fromBaseQuantity: invert(gallon),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 8 gal
    name: 'bushel',
    baseQuantity: 'volume',
    abbreviations: ['bu'],
    toBaseQuantity: bushel,
    fromBaseQuantity: invert(bushel),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 4 gal
    name: 'bucket',
    baseQuantity: 'volume',
    abbreviations: ['bkt'],
    toBaseQuantity: bucket,
    fromBaseQuantity: invert(bucket),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // = 1233.48183754752 m3
    name: 'acrefoot',
    baseQuantity: 'volume',
    abbreviations: ['acft'],
    toBaseQuantity: acrefoot,
    fromBaseQuantity: invert(acrefoot),
  },
];
