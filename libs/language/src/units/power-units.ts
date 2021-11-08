import { UnitOfMeasure } from './known-units';

export const baseUnit = 'watt';

export const units: UnitOfMeasure[] = [
  {
    name: 'watt',
    abbreviations: ['W'],
    baseQuantity: 'power',
    toBaseQuantity: (q) => q,
    fromBaseQuantity: (q) => q,
  },
];
