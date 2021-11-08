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

// electric current
// amperes: 'ampere',
// a: 'ampere',

// // luminous intensity
// candelas: 'candela',
// cd: 'candela',

// // information
// bits: 'bit',
// bytes: 'byte',

// // energy per time
// watts: 'watt',
