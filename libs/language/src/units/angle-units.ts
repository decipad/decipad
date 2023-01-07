import DeciNumber, { N } from '@decipad/number';
import { identity, invert } from '../utils';
import { UnitOfMeasure } from './known-units';

const PI = N(Math.PI);

const degreeToRadian = (deg: DeciNumber): DeciNumber => deg.mul(PI).div(N(180));

export const units: UnitOfMeasure[] = [
  {
    name: 'radian',
    symbols: ['r', 'rad'],
    pretty: 'rad',
    baseQuantity: 'angle',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
  {
    name: 'degree',
    symbols: ['°'],
    pretty: '°',
    baseQuantity: 'angle',
    toBaseQuantity: degreeToRadian,
    fromBaseQuantity: invert(degreeToRadian),
  },
];
