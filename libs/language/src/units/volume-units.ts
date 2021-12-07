import { identity } from '../utils';
import { UnitOfMeasure } from './known-units';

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
    toBaseQuantity: (x) => x.mul(454_609).div(1e8),
    fromBaseQuantity: (meters) => meters.div(454_609).mul(1e8),
  },
];
