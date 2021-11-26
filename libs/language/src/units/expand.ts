import Fraction from 'fraction.js';
import { getDefined } from '@decipad/utils';
import { getUnitByName } from './known-units';
import { AST } from '../parser';
import { normalizeUnits } from '../type';
import { expansions, ExpandTo } from './expansions';
import { baseUnitForBaseQuantity } from './base-units';

type ExpandResult = [Fraction, AST.Unit[] | null];

const reduceBaseUnitsToExpendedResult =
  (unit: AST.Unit) =>
  (
    [expandedN, expandedUnits]: ExpandResult,
    expandTo: ExpandTo
  ): ExpandResult => {
    const baseTargetUnit = baseUnitForBaseQuantity(expandTo.baseQuantity);
    if (!baseTargetUnit) {
      return [expandedN, expandedUnits];
    }
    return [
      getDefined(
        getUnitByName(baseTargetUnit),
        `could not find unit with name ${baseTargetUnit}`
      ).fromBaseQuantity(expandedN),
      [
        ...(expandedUnits || []),
        {
          unit: baseTargetUnit,
          multiplier: unit.multiplier,
          exp: unit.exp,
          known: unit.known,
        },
      ],
    ];
  };

function expandUnitAndValue(n: Fraction, unit: AST.Unit): ExpandResult {
  const knownUnit = getUnitByName(unit.unit);
  if (knownUnit) {
    const expansion = expansions[knownUnit.baseQuantity];
    if (expansion) {
      const convertedN = knownUnit.toBaseQuantity(n);
      return expansion.expandedUnits.reduce<ExpandResult>(
        reduceBaseUnitsToExpendedResult(unit),
        [convertedN, []]
      );
    }
  }
  return [n, [unit]];
}

function expandUnitsNoNormalize(n: Fraction, units: AST.Unit[]): ExpandResult {
  return units.reduce<ExpandResult>(
    ([n, units], unit) => {
      const [newN, newUnits] = expandUnitAndValue(n, unit);
      return [newN, [...(units || []), ...(newUnits || [])]];
    },
    [n, []]
  );
}

export function expandUnitsAndValue(
  n: Fraction,
  units: AST.Unit[]
): ExpandResult {
  const [newN, newUnits] = expandUnitsNoNormalize(n, units);
  return [newN, normalizeUnits(newUnits)];
}

function expandUnit(unit: AST.Unit): AST.Unit[] {
  const knownUnit = getUnitByName(unit.unit);
  if (knownUnit) {
    const expandTo = expansions[knownUnit.baseQuantity];
    if (expandTo) {
      return expandTo.expandedUnits.map((expandedUnit) => {
        const targetUnitName = baseUnitForBaseQuantity(
          expandedUnit.baseQuantity
        );
        const toUnit = {
          unit: targetUnitName,
          exp: expandedUnit.exp * unit.exp,
          multiplier: unit.multiplier,
          known: true,
        };
        return toUnit;
      });
    }
  }
  return [unit];
}

export function expandUnits(_units: AST.Unit[]): AST.Unit[] | null {
  let units = _units;
  let beforeCount = units.length;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    units = normalizeUnits(units.flatMap(expandUnit)) ?? [];
    if (units.length === beforeCount) {
      break;
    }
    beforeCount = units.length;
  }
  return units;
}
