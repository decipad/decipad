import { ValueLocation } from './types';
import {
  iterProgram,
  findSymbolsUsed,
  getDefinedSymbol,
  getStatement,
  LocationSet,
} from './utils';

export const getDependents = (
  program: AST.Block[],
  dependentsOf: ValueLocation[]
) => {
  const startingSet = new LocationSet(dependentsOf);
  const dependents: ValueLocation[] = [];
  const dependencySymbols = new Set(
    getSymbolsDefinedInLocs(program, dependentsOf)
  );

  iterProgram(program, (stmt, loc) => {
    if (startingSet.has(loc)) {
      return;
    }

    const usedSymbols = findSymbolsUsed(stmt);

    if (usedSymbols.some((sym) => dependencySymbols.has(sym))) {
      // Mark as dep
      dependents.push(loc);

      // Place the symbol if any in the dependency bag so its uses are identified
      const sym = getDefinedSymbol(getStatement(program, loc));
      if (sym != null) {
        dependencySymbols.add(sym);
      }
    }
  });

  return dependents;
};

const getSymbolsDefinedInLocs = (
  program: AST.Block[],
  dependentsOf: ValueLocation[]
) =>
  dependentsOf
    .map((loc) => getDefinedSymbol(getStatement(program, loc)))
    .filter((sym) => sym != null);
