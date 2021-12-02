import { UnitOfMeasure } from './known-units';
import { identity } from '../utils';

export const units: UnitOfMeasure[] = [
  {
    name: 'squaremeter',
    abbreviations: ['m2'],
    pretty: 'm²',
    baseQuantity: 'area',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
  {
    name: 'squaremile',
    abbreviations: ['sqmi'],
    baseQuantity: 'area',
    toBaseQuantity: (sqmi) => sqmi.mul(2589988110336).div(1000000),
    fromBaseQuantity: (sqm) => sqm.mul(100000).div(2589988110336),
  },
  {
    name: 'acre',
    abbreviations: ['ac'],
    baseQuantity: 'area',
    toBaseQuantity: (acres) => acres.mul(404686).div(100),
    fromBaseQuantity: (sqm) => sqm.mul(100).div(404686),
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
    toBaseQuantity: (hectares) => hectares.mul(10000),
    fromBaseQuantity: (sqm) => sqm.div(10000),
  },
];
