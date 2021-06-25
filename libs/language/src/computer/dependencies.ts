import { ValueLocation } from './types';
import { iterProgram, findSymbolsUsed, getSymbol, getStatement } from './utils';

export function getTargetDependencies(
  program: AST.Block[],
  targets: [number, number][]
) {
  const foundDependencies = [...targets];

  // Map defined names (var:A, fn:dothing) to where they're defined
  const definitionIndex = new Map<string, ValueLocation>();
  iterProgram(program, (stmt, loc) => {
    const definedSymbol = getSymbol(stmt);

    if (definedSymbol != null) {
      definitionIndex.set(definedSymbol, loc);
    }
  });

  function findDefinitionStatement(defName: string) {
    const loc = definitionIndex.get(defName);

    if (loc != null) {
      // We don't go to the same place twice
      definitionIndex.delete(defName);

      return loc;
    } else {
      return null;
    }
  }

  // Recursively find dependencies of a single target
  function findDependencies(target: ValueLocation | null) {
    if (target == null) return;

    const stmt = getStatement(program, target);
    for (const sym of findSymbolsUsed(stmt)) {
      const definedAt = findDefinitionStatement(sym);

      if (definedAt != null) {
        foundDependencies.push(definedAt);
        findDependencies(definedAt);
      }
    }
  }

  // The targets the user is subscribed to are our roots in this dep lookup
  for (const target of targets) {
    findDependencies(target);
  }

  return foundDependencies;
}
