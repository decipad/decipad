import { UnitOfMeasure } from './known-units';
import { identity } from '../utils';

export const units: UnitOfMeasure[] = [
  {
    name: 'euro',
    abbreviations: ['eur', '€'],
    baseQuantity: 'EUR',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
  {
    name: 'dollar',
    abbreviations: ['$', 'usd'],
    baseQuantity: 'USD',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
  {
    name: 'britishpounds',
    abbreviations: ['£', 'gbp'],
    baseQuantity: 'GBP',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
  {
    name: 'swedishkrona',
    abbreviations: ['sek'],
    baseQuantity: 'SEK',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
];
