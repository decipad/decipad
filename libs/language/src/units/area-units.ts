import { UnitOfMeasure } from './known-units';
import { identity } from '../utils';
import { mile, yard, foot, inch } from './length-units';

const acre = 4_046.8564224;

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
    name: 'squarekilometre',
    abbreviations: ['km2', 'km²'],
    pretty: (n) => `${n} km²`,
    baseQuantity: 'area',
    toBaseQuantity: (km2) => km2.mul(1_000_000),
    fromBaseQuantity: (sqm) => sqm.div(1_000_000),
  },
  {
    name: 'squaremile',
    abbreviations: ['sqmi'],
    pretty: (n) => `${n} sq mi`,
    baseQuantity: 'area',
    toBaseQuantity: (sqmi) => sqmi.mul(mile).mul(mile),
    fromBaseQuantity: (sqm) => sqm.div(mile).mul(mile),
  },
  {
    name: 'squareyard',
    abbreviations: ['sqyd'],
    pretty: (n) => `${n} sq yd`,
    baseQuantity: 'area',
    toBaseQuantity: (sqyd) => sqyd.mul(yard).mul(yard),
    fromBaseQuantity: (sqm) => sqm.div(yard).mul(yard),
  },
  {
    name: 'squarefoot',
    abbreviations: ['sqft'],
    pretty: (n) => `${n} sq ft`,
    baseQuantity: 'area',
    toBaseQuantity: (sqft) => sqft.mul(foot).mul(foot),
    fromBaseQuantity: (sqm) => sqm.div(foot).mul(foot),
  },
  {
    name: 'squareinch',
    abbreviations: ['sqin'],
    pretty: (n) => `${n} sq in`,
    baseQuantity: 'area',
    toBaseQuantity: (sqft) => sqft.mul(inch).mul(inch),
    fromBaseQuantity: (sqm) => sqm.div(inch).mul(inch),
  },
  {
    name: 'acre',
    abbreviations: ['ac'],
    baseQuantity: 'area',
    toBaseQuantity: (acres) => acres.mul(acre),
    fromBaseQuantity: (sqm) => sqm.div(acre),
  },
  {
    name: 'are',
    abbreviations: ['a'],
    baseQuantity: 'area',
    toBaseQuantity: (ares) => ares.mul(100),
    fromBaseQuantity: (sqm) => sqm.div(100),
  },
  {
    name: 'hectare',
    abbreviations: ['ha'],
    baseQuantity: 'area',
    toBaseQuantity: (hectares) => hectares.mul(10_000),
    fromBaseQuantity: (sqm) => sqm.div(10_000),
  },
  {
    name: 'barony',
    baseQuantity: 'area',
    toBaseQuantity: (x) => x.mul(acre).mul(4000),
    fromBaseQuantity: (sqm) => sqm.div(acre).div(4000),
  },
  {
    name: 'barn',
    abbreviations: ['b'],
    baseQuantity: 'area',
    toBaseQuantity: (x) => x.mul(10).div(1e28),
    fromBaseQuantity: (sqm) => sqm.div(10).div(1e28),
  },
];
