import { UnitOfMeasure } from './known-units';
import { identity } from '../utils';

export const inch = 0.0254;
export const foot = 12 * inch;
export const yard = 3 * foot;
export const mile = 1_760 * yard;
const ls = 299_792_458;

export const units: UnitOfMeasure[] = [
  {
    name: 'meter',
    abbreviations: ['m', 'metre'],
    baseQuantity: 'length',
    toBaseQuantity: identity,
    fromBaseQuantity: identity,
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 0.0254 m
    name: 'inch',
    abbreviations: ['in'],
    baseQuantity: 'length',
    toBaseQuantity: (inches) => inches.mul(inch),
    fromBaseQuantity: (meters) => meters.div(inch),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 0.3048 m
    name: 'foot',
    baseQuantity: 'length',
    abbreviations: ['ft'],
    toBaseQuantity: (ft) => ft.mul(foot),
    fromBaseQuantity: (meters) => meters.div(foot),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 0.9144 m
    name: 'yard',
    abbreviations: ['yd'],
    baseQuantity: 'length',
    toBaseQuantity: (yards) => yards.mul(yard),
    fromBaseQuantity: (meters) => meters.div(yard),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // = 201.168 m
    name: 'furlong',
    abbreviations: ['fur'],
    baseQuantity: 'length',
    toBaseQuantity: (furlongs) => furlongs.mul(201_168).div(1e3),
    fromBaseQuantity: (meters) => meters.div(201_168).mul(1e3),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 1609.344 m
    name: 'mile',
    abbreviations: ['mi'],
    baseQuantity: 'length',
    toBaseQuantity: (miles) => miles.mul(mile),
    fromBaseQuantity: (meters) => meters.div(mile),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 1852 m
    name: 'nauticalmile',
    abbreviations: ['nmi'],
    baseQuantity: 'length',
    toBaseQuantity: (nauticalMiles) => nauticalMiles.mul(1_852),
    fromBaseQuantity: (meters) => meters.div(1_852),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // = 5556 m
    name: 'nauticalleague',
    abbreviations: ['nl'],
    baseQuantity: 'length',
    toBaseQuantity: (nl) => nl.mul(5_556),
    fromBaseQuantity: (meters) => meters.div(5_556),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 0.1 nm
    name: 'angstrom',
    baseQuantity: 'length',
    abbreviations: ['Å'],
    pretty: (n) => `${n} Å`,
    toBaseQuantity: (angstroms) => angstroms.div(1e10),
    fromBaseQuantity: (meters) => meters.mul(1e10),
  },
  {
    // https://physics.nist.gov/cgi-bin/cuu/Value?bohrrada0
    // ≈ 5.29177210903 x 10e-11 m
    name: 'bohr',
    abbreviations: ['a0', 'a₀'],
    pretty: (n) => `${n} a₀`,
    baseQuantity: 'length',
    toBaseQuantity: (a0) => a0.mul(529_177_210_903).div(1e22),
    fromBaseQuantity: (meters) => meters.div(529_177_210_903).mul(1e22),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 1×10e−18 m
    name: 'attometre',
    baseQuantity: 'length',
    abbreviations: ['am'],
    toBaseQuantity: (am) => am.div(1e18),
    fromBaseQuantity: (meters) => meters.mul(1e18),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 1×10e−15 m
    name: 'fermi',
    baseQuantity: 'length',
    abbreviations: ['fm'],
    toBaseQuantity: (fm) => fm.div(1e15),
    fromBaseQuantity: (meters) => meters.mul(1e15),
  },
  {
    // https://en.wikipedia.org/wiki/Smoot
    // 1.702 m
    name: 'smoot',
    baseQuantity: 'length',
    toBaseQuantity: (smoots) => smoots.mul(1_702).div(1e3),
    fromBaseQuantity: (meters) => meters.div(1_702).mul(1e3),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 149597870700 m
    name: 'astronomicalunit',
    abbreviations: ['au'],
    baseQuantity: 'length',
    toBaseQuantity: (au) => au.mul(149_597_870_700),
    fromBaseQuantity: (meters) => meters.div(149_597_870_700),
  },
  {
    // https://en.wikipedia.org/wiki/Light-second
    // ≡ 299792458 m
    name: 'lightsecond',
    abbreviations: ['ls'],
    baseQuantity: 'length',
    toBaseQuantity: (x) => x.mul(ls),
    fromBaseQuantity: (meters) => meters.div(ls),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 60 light-seconds
    name: 'lightminute',
    abbreviations: ['lm'],
    baseQuantity: 'length',
    toBaseQuantity: (x) => x.mul(ls).mul(60),
    fromBaseQuantity: (meters) => meters.div(ls).mul(60),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 60 light-minutes
    name: 'lighthour',
    abbreviations: ['lh'],
    baseQuantity: 'length',
    toBaseQuantity: (x) => x.mul(ls).mul(60).mul(60),
    fromBaseQuantity: (meters) => meters.div(ls).mul(60).mul(60),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 24 light-hours
    name: 'lightday',
    abbreviations: ['ld'],
    baseQuantity: 'length',
    toBaseQuantity: (x) => x.mul(ls).mul(60).mul(60).mul(24),
    fromBaseQuantity: (meters) => meters.div(ls).mul(60).mul(60).mul(24),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 9.4607304725808×10e15 m
    name: 'lightyear',
    abbreviations: ['ly'],
    baseQuantity: 'length',
    toBaseQuantity: (ly) => ly.mul(9_460_730_472_580_800),
    fromBaseQuantity: (meters) => meters.div(9_460_730_472_580_800),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≈ 20.11684 m
    // ≡ 66 ft (US) ≡ 4 rods
    name: 'chain',
    baseQuantity: 'length',
    abbreviations: ['ch'],
    toBaseQuantity: (ch) => ch.mul(foot).mul(66),
    fromBaseQuantity: (meters) => meters.div(foot).div(66),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // = 1.8288 m
    // ≡ 6 ft (US)
    name: 'fathom',
    baseQuantity: 'length',
    abbreviations: ['ftm'],
    toBaseQuantity: (ftm) => ftm.mul(foot).mul(6),
    fromBaseQuantity: (meters) => meters.div(foot).div(6),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 1⁄100 ch ≡ 0.66 ft (US) ≡ 7.92 in
    // ≈ 0.2011684 m
    name: 'link',
    baseQuantity: 'length',
    abbreviations: ['lnk'],
    toBaseQuantity: (lnk) => lnk.mul(foot).mul(66).div(1e2),
    fromBaseQuantity: (meters) => meters.div(foot).div(66).mul(1e2),
  },
  {
    // https://en.wikipedia.org/wiki/Marathon
    // ≡ 42195 m
    name: 'marathon',
    baseQuantity: 'length',
    toBaseQuantity: (marathon) => marathon.mul(42_195),
    fromBaseQuantity: (meters) => meters.div(42_195),
  },
  {
    // https://en.wikipedia.org/wiki/Parsec
    // ≈ 30856775814913673 m
    name: 'parsec',
    baseQuantity: 'length',
    abbreviations: ['pc'],
    toBaseQuantity: (pc) => pc.mul(30_856_775_814_913_673),
    fromBaseQuantity: (meters) => meters.div(30_856_775_814_913_673),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≈ 0.000351450 m
    // ≡ 1⁄72.272 in
    name: 'point',
    baseQuantity: 'length',
    abbreviations: ['pt'],
    toBaseQuantity: (pt) => pt.mul(inch).div(72_272).mul(1e3),
    fromBaseQuantity: (meters) => meters.div(inch).mul(72_272).div(1e3),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // = 1.7638×10−5 m
    // ≡ 1⁄1440 in
    name: 'twip',
    baseQuantity: 'length',
    abbreviations: ['twp'],
    toBaseQuantity: (twp) => twp.mul(inch).div(1_440),
    fromBaseQuantity: (meters) => meters.div(inch).mul(1_440),
  },
  {
    // https://en.wikipedia.org/wiki/Rope_(unit)
    // = 6.096 m
    // ≡ 20 ft (US)
    name: 'rope',
    baseQuantity: 'length',
    toBaseQuantity: (x) => x.mul(6_096).div(1e3),
    fromBaseQuantity: (meters) => meters.div(6_096).mul(1e3),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // = 5.0292 m
    name: 'rod',
    baseQuantity: 'length',
    abbreviations: ['rd'],
    toBaseQuantity: (x) => x.mul(50_292).div(1e4),
    fromBaseQuantity: (meters) => meters.div(50_292).div(1e4),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≈ 4828 m
    name: 'league',
    baseQuantity: 'length',
    abbreviations: ['lea'],
    toBaseQuantity: (x) => x.mul(4_828),
    fromBaseQuantity: (meters) => meters.div(4_828),
  },
  {
    // https://en.wikipedia.org/wiki/Conversion_of_units
    // ≡ 0.1016 m
    // ≡ 4 in (US)
    name: 'hand',
    baseQuantity: 'length',
    toBaseQuantity: (x) => x.mul(1_016).div(1e4),
    fromBaseQuantity: (meters) => meters.div(1_016).div(1e4),
  },
  {
    // https://en.wikipedia.org/wiki/Pica_(typography)
    // ≡ 12 points
    name: 'pica',
    baseQuantity: 'length',
    toBaseQuantity: (pica) => pica.mul(12).mul(inch).div(72_272).mul(1e3),
    fromBaseQuantity: (meters) => meters.div(12).div(inch).mul(72_272).div(1e3),
  },
];
