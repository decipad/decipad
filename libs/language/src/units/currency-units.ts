import { UnitOfMeasure } from './known-units';
import { identity } from '../utils';

export const units: UnitOfMeasure[] = [
  {
    name: 'euro',
    symbols: ['€', 'eur', 'EUR'],
    baseQuantity: 'EUR',
    pretty: '€',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
  {
    name: 'usdollar',
    symbols: ['$', 'usd', 'USD'],
    aliases: ['dollar'],
    baseQuantity: 'USD',
    pretty: '$',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
  {
    name: 'britishpound',
    symbols: ['£', 'gbp', 'GBP'],
    baseQuantity: 'GBP',
    pretty: '£',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
  {
    name: 'swedishkrona',
    symbols: ['sek', 'SEK'],
    baseQuantity: 'SEK',
    pretty: 'kr',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
  {
    name: 'scarab',
    symbols: ['¤', 'xxx', 'XXX'],
    baseQuantity: 'XXX',
    pretty: '¤',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
  {
    name: 'norwegiankrona',
    symbols: ['nok'],
    baseQuantity: 'NOK',
    pretty: 'kr',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
];
