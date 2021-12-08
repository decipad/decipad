import { identity } from '../utils';
import { UnitOfMeasure } from './known-units';

const gallon = 454_609;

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
    toBaseQuantity: (liters) => liters.div(1_000),
    fromBaseQuantity: (meters) => meters.mul(1_000),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 0.99108963072 m3
    name: 'ton',
    baseQuantity: 'volume',
    toBaseQuantity: (x) => x.mul(99_108_963_072).div(1e11),
    fromBaseQuantity: (meters) => meters.div(99_108_963_072).mul(1e11),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡  250.0×10−6 m3
    name: 'cup',
    baseQuantity: 'volume',
    toBaseQuantity: (cup) => cup.mul(250).div(1_000_000),
    fromBaseQuantity: (meters) => meters.div(250).mul(1_000_000),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡  15×10−6 m3
    name: 'tablespoon',
    baseQuantity: 'volume',
    abbreviations: ['tbsp'],
    toBaseQuantity: (x) => x.mul(15).div(1_000_000),
    fromBaseQuantity: (meters) => meters.div(15).mul(1_000_000),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 28.4130625×10e−6 m3
    name: 'ounce',
    baseQuantity: 'volume',
    abbreviations: ['floz'],
    toBaseQuantity: (x) => x.mul(284_130_625).div(1e13),
    fromBaseQuantity: (meters) => meters.div(284_130_625).mul(1e13),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // = 568.26125×10−6 m3
    name: 'pint',
    baseQuantity: 'volume',
    toBaseQuantity: (x) => x.mul(56_826_125).div(1e11),
    fromBaseQuantity: (meters) => meters.div(56_826_125).mul(1e11),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡  5×10−6 m3
    name: 'teaspoon',
    baseQuantity: 'volume',
    abbreviations: ['tsp'],
    toBaseQuantity: (x) => x.mul(5).div(1_000_000),
    fromBaseQuantity: (meters) => meters.div(5).mul(1_000_000),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 1/16 tsp
    name: 'pinch',
    baseQuantity: 'volume',
    toBaseQuantity: (x) => x.mul(5).div(1_000_000).div(16),
    fromBaseQuantity: (meters) => meters.div(5).mul(1_000_000).div(16),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 1/2 pinch
    name: 'dash',
    baseQuantity: 'volume',
    toBaseQuantity: (x) => x.mul(5).div(1_000_000).div(16).div(2),
    fromBaseQuantity: (meters) => meters.div(5).mul(1_000_000).div(16).div(2),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // = 0.16365924 m3
    name: 'barrel',
    baseQuantity: 'volume',
    abbreviations: ['bl'],
    toBaseQuantity: (x) => x.mul(16_365_924).div(1e8),
    fromBaseQuantity: (meters) => meters.div(16_365_924).mul(1e8),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 4.54609×10−3 m3
    name: 'gallon',
    baseQuantity: 'volume',
    abbreviations: ['gal'],
    toBaseQuantity: (x) => x.mul(gallon).div(1e8),
    fromBaseQuantity: (meters) => meters.div(gallon).mul(1e8),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 8 gal
    name: 'bushel',
    baseQuantity: 'volume',
    abbreviations: ['bu'],
    toBaseQuantity: (x) => x.mul(gallon).div(1e8).mul(8),
    fromBaseQuantity: (meters) => meters.div(gallon).mul(1e8).mul(8),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 4 gal
    name: 'bucket',
    baseQuantity: 'volume',
    abbreviations: ['bkt'],
    toBaseQuantity: (x) => x.mul(gallon).div(1e8).mul(4),
    fromBaseQuantity: (meters) => meters.div(gallon).mul(1e8).mul(4),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // = 1233.48183754752 m3
    name: 'acrefoot',
    baseQuantity: 'volume',
    abbreviations: ['acft'],
    toBaseQuantity: (x) => x.mul(123_348_183_754_752).div(1e14),
    fromBaseQuantity: (meters) => meters.div(123_348_183_754_752).mul(1e14),
  },
];
