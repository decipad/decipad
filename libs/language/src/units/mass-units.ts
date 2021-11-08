import { UnitOfMeasure } from './known-units';

export const baseUnit = 'kilogram';

export const units: UnitOfMeasure[] = [
  {
    name: 'pound',
    baseQuantity: 'mass',
    toBaseQuantity: (pounds) => pounds / 2.205,
    fromBaseQuantity: (kg) => kg * 2.205,
  },
  {
    name: 'ounce',
    baseQuantity: 'mass',
    toBaseQuantity: (ounces) => ounces / 35.274,
    fromBaseQuantity: (kg) => kg * 35.274,
  },
  {
    name: 'ton',
    baseQuantity: 'mass',
    toBaseQuantity: (tons) => tons * 1000,
    fromBaseQuantity: (kg) => kg / 1000,
  },
];
