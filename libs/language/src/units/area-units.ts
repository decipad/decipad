import { UnitOfMeasure } from './known-units';
import { identity } from '../utils';
import { mile, yard, foot, inch } from './length-units';

const acre = 40_468_564_224;

export const units: UnitOfMeasure[] = [
  {
    name: 'squaremeter',
    abbreviations: ['m2', 'm²'],
    pretty: (n) => `${n} m²`,
    baseQuantity: 'area',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 10e6 m2
    name: 'squarekilometre',
    abbreviations: ['km2', 'km²'],
    pretty: (n) => `${n} km²`,
    baseQuantity: 'area',
    toBaseQuantity: (km2) => km2.mul(1_000_000),
    fromBaseQuantity: (sqm) => sqm.div(1_000_000),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 2.589988110336×10e6 m2
    // ≡ 1 m × 1 m
    name: 'squaremile',
    abbreviations: ['sqmi'],
    pretty: (n) => `${n} sq mi`,
    baseQuantity: 'area',
    toBaseQuantity: (sqmi) => sqmi.mul(mile).mul(mile),
    fromBaseQuantity: (sqm) => sqm.div(mile).mul(mile),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 0.83612736 m2
    // ≡ 1 yd × 1 yd
    name: 'squareyard',
    abbreviations: ['sqyd'],
    pretty: (n) => `${n} sq yd`,
    baseQuantity: 'area',
    toBaseQuantity: (sqyd) => sqyd.mul(yard).mul(yard),
    fromBaseQuantity: (sqm) => sqm.div(yard).mul(yard),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 9.290304×10e−2 m2
    // ≡ 1 ft × 1 ft
    name: 'squarefoot',
    abbreviations: ['sqft'],
    pretty: (n) => `${n} sq ft`,
    baseQuantity: 'area',
    toBaseQuantity: (sqft) => sqft.mul(foot).mul(foot),
    fromBaseQuantity: (sqm) => sqm.div(foot).mul(foot),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 6.4516×10e−4 m2
    // ≡ 1 inch × 1 inch
    name: 'squareinch',
    abbreviations: ['sqin'],
    pretty: (n) => `${n} sq in`,
    baseQuantity: 'area',
    toBaseQuantity: (sqft) => sqft.mul(inch).mul(inch),
    fromBaseQuantity: (sqm) => sqm.div(inch).mul(inch),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 4046.8564224 m2
    // ≡ 1 ch × 10 ch = 4840 sq yd
    name: 'acre',
    abbreviations: ['ac'],
    baseQuantity: 'area',
    toBaseQuantity: (acres) => acres.mul(acre).div(1e7),
    fromBaseQuantity: (sqm) => sqm.div(acre).mul(10e7),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 100 m2
    name: 'are',
    abbreviations: ['a'],
    baseQuantity: 'area',
    toBaseQuantity: (ares) => ares.mul(100),
    fromBaseQuantity: (sqm) => sqm.div(100),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 10000 m2
    name: 'hectare',
    abbreviations: ['ha'],
    baseQuantity: 'area',
    toBaseQuantity: (hectares) => hectares.mul(10_000),
    fromBaseQuantity: (sqm) => sqm.div(10_000),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 1.61874256896×107 m2
    // ≡ 4000 ac
    name: 'barony',
    baseQuantity: 'area',
    toBaseQuantity: (x) => x.mul(acre).div(1e7).mul(4_000),
    fromBaseQuantity: (sqm) => sqm.mul(acre).div(1e7).div(4_000),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 10e−28 m2
    name: 'barn',
    abbreviations: ['b'],
    baseQuantity: 'area',
    toBaseQuantity: (x) => x.mul(10).div(1e28),
    fromBaseQuantity: (sqm) => sqm.div(10).div(1e28),
  },
];
