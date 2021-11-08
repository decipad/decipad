import { UnitOfMeasure } from './known-units';

export const baseUnit = 'gram';

export const units: UnitOfMeasure[] = [
  {
    name: 'gram',
    abbreviations: ['g'],
    baseQuantity: 'mass',
    toBaseQuantity: (q) => q,
    fromBaseQuantity: (q) => q,
  },
  {
    name: 'pound',
    baseQuantity: 'mass',
    toBaseQuantity: (pounds) => pounds / 2205,
    fromBaseQuantity: (g) => g * 2205,
  },
  {
    name: 'ounce',
    baseQuantity: 'mass',
    toBaseQuantity: (ounces) => ounces / 35274,
    fromBaseQuantity: (g) => g * 35274,
  },
  {
    name: 'ton',
    baseQuantity: 'mass',
    toBaseQuantity: (tons) => tons * 1000000,
    fromBaseQuantity: (g) => g / 1000000,
  },
];
