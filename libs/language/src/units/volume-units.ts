import { UnitOfMeasure } from './known-units';

export const baseUnit = 'meter';

export const units: UnitOfMeasure[] = [
  {
    name: 'liter',
    baseQuantity: 'volume',
    toBaseQuantity: (liters) => liters / 39.37,
    fromBaseQuantity: (meters) => meters * 39.37,
  },
  {
    name: 'angstrom',
    baseQuantity: 'length',
    toBaseQuantity: (angstroms) => angstroms * 1e-10,
    fromBaseQuantity: (meters) => meters / 1e-10,
  },
];
