import { singular } from './pluralize';

export function normalizeUnitName(unit: string): string {
  const label = unit.toLocaleLowerCase();
  if (label === 'are') {
    return label;
  } else {
    return singular(unit.toLocaleLowerCase());
  }
}

export function sameUnit(unitA: string, unitB: string): boolean {
  return normalizeUnitName(unitA) === normalizeUnitName(unitB);
}
