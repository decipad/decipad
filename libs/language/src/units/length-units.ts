import { UnitOfMeasure } from './known-units';

export const baseUnit = 'meter';

export const units: UnitOfMeasure[] = [
  {
    name: 'meter',
    abbreviations: ['m', 'metre'],
    baseQuantity: 'length',
    toBaseQuantity: (q) => q,
    fromBaseQuantity: (q) => q,
  },
  {
    name: 'inch',
    baseQuantity: 'length',
    toBaseQuantity: (inches) => inches / 39.3701,
    fromBaseQuantity: (meters) => meters * 39.3701,
  },
  {
    name: 'angstrom',
    baseQuantity: 'length',
    toBaseQuantity: (angstroms) => angstroms * 1e-10,
    fromBaseQuantity: (meters) => meters / 1e-10,
  },
];
