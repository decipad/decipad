import { UnitOfMeasure } from './known-units';

export const baseUnit = 'atmosphere';

export const units: UnitOfMeasure[] = [
  {
    name: 'pascal',
    baseQuantity: 'pressure',
    toBaseQuantity: (pascals) => pascals * 101325,
    fromBaseQuantity: (atmospheres) => atmospheres / 101325,
  },
  {
    name: 'bar',
    baseQuantity: 'pressure',
    toBaseQuantity: (bars) => bars * 100000,
    fromBaseQuantity: (atmospheres) => atmospheres / 100000,
  },
  {
    name: 'mmhg',
    baseQuantity: 'pressure',
    toBaseQuantity: (mmhg) => mmhg * 133.322,
    fromBaseQuantity: (atmospheres) => atmospheres / 133.322,
  },
];
