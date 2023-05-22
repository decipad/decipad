import { identity } from '@decipad/utils';
import type { UnitOfMeasure } from './known-units';

export const units: UnitOfMeasure[] = [
  {
    name: 'steradian',
    symbols: ['sr'],
    baseQuantity: 'solid angle',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
];
