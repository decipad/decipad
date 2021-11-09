import { UnitOfMeasure } from './known-units';

export const baseUnit = 'ampere';

export const units: UnitOfMeasure[] = [
  {
    name: 'ampere',
    baseQuantity: 'electric current',
    toBaseQuantity: (q) => q,
    fromBaseQuantity: (q) => q,
  },
];
