import { UnitOfMeasure } from './known-units';

export const baseUnit = 'bit';

export const units: UnitOfMeasure[] = [
  {
    name: 'byte',
    baseQuantity: 'information',
    toBaseQuantity: (byte) => byte * 8,
    fromBaseQuantity: (bits) => Math.ceil(bits / 8),
  },
];
