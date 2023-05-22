import { identity } from '@decipad/utils';
import type { UnitOfMeasure } from './known-units';

export const units: UnitOfMeasure[] = [
  {
    name: 'candela',
    symbols: ['ca'],
    baseQuantity: 'luminous intensity',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
];
