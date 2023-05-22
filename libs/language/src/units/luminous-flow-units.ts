import { identity } from '@decipad/utils';
import type { UnitOfMeasure } from './known-units';

export const units: UnitOfMeasure[] = [
  {
    name: 'lumen',
    symbols: ['lm'],
    baseQuantity: 'luminous flow',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
];
