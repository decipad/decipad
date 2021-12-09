import { UnitOfMeasure } from './known-units';
import { identity, invert } from '../utils';

type Converter = UnitOfMeasure['toBaseQuantity'];
const pound: Converter = (x) => x.mul(4_535_925).div(1e4);
const ounce: Converter = (x) => x.mul(283_495).div(1e4);
const tonne: Converter = (x) => x.mul(1_000_000);
const ton: Converter = (x) => x.mul(10_160_469_088).div(1e7);

export const units: UnitOfMeasure[] = [
  {
    name: 'gram',
    abbreviations: ['g', 'gr'],
    baseQuantity: 'mass',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
  {
    name: 'pound',
    baseQuantity: 'mass',
    toBaseQuantity: pound,
    fromBaseQuantity: invert(pound),
  },
  {
    name: 'ounce',
    baseQuantity: 'mass',
    toBaseQuantity: ounce,
    fromBaseQuantity: invert(ounce),
  },
  {
    name: 'tonne',
    baseQuantity: 'mass',
    toBaseQuantity: tonne,
    fromBaseQuantity: invert(tonne),
  },
  {
    name: 'tonne',
    baseQuantity: 'mass',
    toBaseQuantity: (x) => x.mul(1000000),
    fromBaseQuantity: (x) => x.div(1000000),
  },
  {
    name: 'ton',
    baseQuantity: 'mass',
    toBaseQuantity: ton,
    fromBaseQuantity: invert(ton),
  },
];
