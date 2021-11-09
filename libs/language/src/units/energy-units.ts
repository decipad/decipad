import { UnitOfMeasure } from './known-units';

export const baseUnit = 'joule';

export const units: UnitOfMeasure[] = [
  {
    name: 'joule',
    baseQuantity: 'energy',
    toBaseQuantity: (q) => q,
    fromBaseQuantity: (q) => q,
  },
  {
    name: 'calorie',
    abbreviations: ['calory'],
    baseQuantity: 'energy',
    toBaseQuantity: (calories) => calories * 4184,
    fromBaseQuantity: (joules) => joules / 4184,
  },
];
