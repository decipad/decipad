import Fraction from 'fraction.js';
import { UnitOfMeasure } from './known-units';
import { identity } from '../utils';

const inch = 0.0254;
const foot = 12 * inch;

export const units: UnitOfMeasure[] = [
  {
    name: 'meter',
    abbreviations: ['m', 'metre'],
    baseQuantity: 'length',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
  {
    name: 'inch',
    abbreviations: ['in'],
    baseQuantity: 'length',
    toBaseQuantity: (inches) => inches.mul(inch),
    fromBaseQuantity: (meters) => meters.div(inch),
  },
  {
    name: 'yard',
    abbreviations: ['yd'],
    baseQuantity: 'length',
    toBaseQuantity: (yards) => yards.mul(0.9144),
    fromBaseQuantity: (meters) => meters.div(0.9144),
  },
  {
    name: 'furlong',
    baseQuantity: 'length',
    toBaseQuantity: (furlongs) => furlongs.mul(201.168),
    fromBaseQuantity: (meters) => meters.div(201.168),
  },
  {
    name: 'mile',
    abbreviations: ['mi'],
    baseQuantity: 'length',
    toBaseQuantity: (miles) => miles.mul(1609.344),
    fromBaseQuantity: (meters) => meters.div(1609.344),
  },
  {
    name: 'nauticalmile',
    abbreviations: ['nmi'],
    baseQuantity: 'length',
    toBaseQuantity: (nauticalMiles) => nauticalMiles.mul(1852),
    fromBaseQuantity: (meters) => meters.div(1852),
  },
  {
    name: 'nauticalleague',
    abbreviations: ['nl'],
    baseQuantity: 'length',
    toBaseQuantity: (nl) => nl.mul(5556),
    fromBaseQuantity: (meters) => meters.div(5556),
  },
  {
    name: 'angstrom',
    baseQuantity: 'length',
    abbreviations: ['Å'],
    pretty: (n) => `${n} Å`,
    toBaseQuantity: (angstroms) => angstroms.div(1e10),
    fromBaseQuantity: (meters) => meters.mul(1e10),
  },
  {
    name: 'attometre',
    baseQuantity: 'length',
    abbreviations: ['am'],
    toBaseQuantity: (am) => am.div(1e18),
    fromBaseQuantity: (meters) => meters.mul(1e18),
  },
  {
    name: 'fermi',
    baseQuantity: 'length',
    abbreviations: ['fm'],
    toBaseQuantity: (fm) => fm.div(1e15),
    fromBaseQuantity: (meters) => meters.mul(1e15),
  },
  {
    name: 'smoot',
    baseQuantity: 'length',
    toBaseQuantity: (smoots) => smoots.mul(1.702),
    fromBaseQuantity: (meters) => meters.div(1.702),
  },
  {
    name: 'foot',
    baseQuantity: 'length',
    abbreviations: ['ft'],
    toBaseQuantity: (ft) => ft.mul(foot),
    fromBaseQuantity: (meters) => meters.div(foot),
  },
  {
    name: 'astronomicalunit',
    abbreviations: ['au'],
    baseQuantity: 'length',
    toBaseQuantity: (au) => au.mul(149597870700),
    fromBaseQuantity: (meters) => meters.div(149597870700),
  },
  {
    // https://physics.nist.gov/cgi-bin/cuu/Value?bohrrada0
    name: 'bohr',
    abbreviations: ['a0', 'a₀'],
    pretty: (n) => `${n} a₀`,
    baseQuantity: 'length',
    toBaseQuantity: (a0) =>
      a0.mul(new Fraction('5.29177210903(80)')).div(10e11),
    fromBaseQuantity: (meters) =>
      meters.div(new Fraction('5.29177210903(80)')).mul(10e11),
  },
  {
    name: 'chain',
    baseQuantity: 'length',
    abbreviations: ['ch'],
    toBaseQuantity: (ch) => ch.mul(foot).mul(66),
    fromBaseQuantity: (meters) => meters.div(foot).div(66),
  },
  {
    name: 'fathom',
    baseQuantity: 'length',
    abbreviations: ['ftm'],
    toBaseQuantity: (ftm) => ftm.mul(foot).mul(6),
    fromBaseQuantity: (meters) => meters.div(foot).div(6),
  },
  {
    name: 'furlong',
    baseQuantity: 'length',
    abbreviations: ['fur'],
    toBaseQuantity: (fur) => fur.mul(201.168),
    fromBaseQuantity: (meters) => meters.div(201.168),
  },
  {
    name: 'lightyear',
    abbreviations: ['ly'],
    baseQuantity: 'length',
    toBaseQuantity: (ly) => ly.mul(9.4607304725808e15),
    fromBaseQuantity: (meters) => meters.div(9.4607304725808e15),
  },
  {
    name: 'link',
    baseQuantity: 'length',
    abbreviations: ['lnk'],
    toBaseQuantity: (lnk) => lnk.mul(foot).mul(0.66),
    fromBaseQuantity: (meters) => meters.div(foot).div(0.66),
  },
  {
    name: 'marathon',
    baseQuantity: 'length',
    toBaseQuantity: (marathon) => marathon.mul(42195),
    fromBaseQuantity: (meters) => meters.div(42195),
  },
  {
    name: 'parsec',
    baseQuantity: 'length',
    abbreviations: ['pc'],
    toBaseQuantity: (pc) => pc.mul(30856775814913700),
    fromBaseQuantity: (meters) => meters.div(30856775814913700),
  },
  {
    name: 'point',
    baseQuantity: 'length',
    abbreviations: ['pt'],
    toBaseQuantity: (pt) => pt.mul(inch).div(72.272),
    fromBaseQuantity: (meters) => meters.div(inch).mul(72.272),
  },
  {
    name: 'twip',
    baseQuantity: 'length',
    abbreviations: ['twp'],
    toBaseQuantity: (twp) => twp.mul(inch).div(1440),
    fromBaseQuantity: (meters) => meters.div(inch).mul(1440),
  },
  {
    name: 'spat',
    baseQuantity: 'length',
    toBaseQuantity: (x) => x.mul(1e12),
    fromBaseQuantity: (meters) => meters.div(1e12),
  },
  {
    name: 'rope',
    baseQuantity: 'length',
    toBaseQuantity: (x) => x.mul(6.096),
    fromBaseQuantity: (meters) => meters.div(6.096),
  },
  {
    name: 'rod',
    baseQuantity: 'length',
    abbreviations: ['rd'],
    toBaseQuantity: (x) => x.mul(5.0292),
    fromBaseQuantity: (meters) => meters.div(5.0292),
  },
  {
    name: 'hand',
    baseQuantity: 'length',
    toBaseQuantity: (x) => x.mul(0.1016),
    fromBaseQuantity: (meters) => meters.div(0.1016),
  },
];
