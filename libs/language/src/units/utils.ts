import { singular, addIrregularRule } from '../pluralize';

export function normalizeUnitName(unit: string): string {
  return singular(unit.toLocaleLowerCase());
}

export function sameUnit(unitA: string, unitB: string): boolean {
  return normalizeUnitName(unitA) === normalizeUnitName(unitB);
}

export function doNotPluralize(abbr: string): void {
  const aux = abbr.toLocaleLowerCase();
  console.log(`not pluralising ${aux}`);
  addIrregularRule(aux, aux);
}
