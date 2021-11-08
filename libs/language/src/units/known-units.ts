import * as LengthUnits from './length-units';
import * as VolumeUnits from './volume-units';
import * as PressureUnits from './pressure-units';
import * as EnergyUnits from './energy-units';
import * as MassUnits from './mass-units';
import * as TemperatureUnits from './temperature-units';
import * as TimeUnits from './time-units';
import * as InformationUnits from './information-units';
import * as SubstanceUnits from './substance-units';
import * as ElectricCurrentUnits from './electric-current-units';

type BaseQuantity =
  | 'length'
  | 'volume'
  | 'pressure'
  | 'energy'
  | 'mass'
  | 'temperature'
  | 'time'
  | 'substance'
  | 'electric current'
  | 'luminous intensity'
  | 'information';

export type UnitOfMeasure = {
  name: string;
  baseQuantity: BaseQuantity;
  abbreviations?: string[];
  toBaseQuantity: (n: number) => number;
  fromBaseQuantity: (n: number) => number;
};

const allUnits: UnitOfMeasure[] = [
  ...LengthUnits.units,
  ...VolumeUnits.units,
  ...PressureUnits.units,
  ...EnergyUnits.units,
  ...MassUnits.units,
  ...TemperatureUnits.units,
  ...TimeUnits.units,
  ...InformationUnits.units,
  ...SubstanceUnits.units,
  ...ElectricCurrentUnits.units,
];

const baseUnits: string[] = [
  LengthUnits.baseUnit,
  VolumeUnits.baseUnit,
  PressureUnits.baseUnit,
  EnergyUnits.baseUnit,
  MassUnits.baseUnit,
  TemperatureUnits.baseUnit,
  TimeUnits.baseUnit,
  InformationUnits.baseUnit,
  SubstanceUnits.baseUnit,
  ElectricCurrentUnits.baseUnit,
];

const knownUnits: UnitOfMeasure[] = [
  {
    name: 'inch',
  },
];

const baseQuantities = [
  {
    quantity: 'length',
    mainUnit: 'meter',
  },
  {
    quantity: 'volume',
    mainUnit: 'liter',
  },
  {
    quantity: 'pressure',
    mainUnit: 'pascal',
  },
  {
    quantity: 'energy',
    mainUnit: 'joule',
  },
  {
    quantity: 'mass',
    mainUnit: 'kilogram',
  },
  {
    quantity: 'temperature',
    mainUnit: 'kelvin',
  },
  {
    quantity: 'time',
    mainUnit: 'second',
  },
  {
    quantity: 'substance',
    mainUnit: 'mole',
  },
  {
    quantity: 'electric current',
    mainUnit: 'ampere',
  },
  {
    quantity: 'luminous intensity',
    mainUnit: 'candela',
  },
  {
    quantity: 'information',
    mainUnit: 'bit',
  },
];

const unitConversions = {
  // information
  byte: {
    to: 'bit',
    convert: (bytes) => 8 * bytes,
  },
};

const unitAliases = {
  // length
  meters: 'meter',
  metre: 'meter',
  metres: 'meter',
  angstroms: 'angstrom',

  // volume
  liters: 'liter',
  l: 'liter',
  quarts: 'quart',
  gallons: 'gallon',

  // pressure
  pascals: 'pascal',
  pa: 'pascal',
  atmospheres: 'atmosphere',
  bars: 'bar',
  ounces: 'ounce',
  tons: 'ton',

  // energy
  joules: 'joule',
  j: 'joule',
  calories: 'calorie',

  // mass
  kilograms: 'kilogram',
  kg: 'kilogram',
  pounds: 'pound',
  lb: 'pound',

  // temperature
  kelvins: 'kelvin',
  k: 'kelvin',
  '°c': 'celcius',
  '°F': 'fahrenheit',

  // time
  seconds: 'second',
  s: 'second',
  minutes: 'minute',
  m: 'minute',
  min: 'minute',
  hours: 'hour',
  days: 'day',
  weeks: 'week',

  // substance
  moles: 'mole',
  mol: 'mole',

  // electric current
  amperes: 'ampere',
  a: 'ampere',

  // luminous intensity
  candelas: 'candela',
  cd: 'candela',

  // information
  bits: 'bit',
  bytes: 'byte',

  // energy per time
  watts: 'watt',
};

const knownUnits = Object.entries(unitAliases).reduce(
  (knownUnits, [fromUnit, toUnit]) => {
    knownUnits.add(fromUnit.toLowerCase());
    knownUnits.add(toUnit.toLowerCase());
    return knownUnits;
  },
  new Set()
);

module.exports.knownUnits = {
  has: (str) => knownUnits.has(str.toLowerCase()),
};
