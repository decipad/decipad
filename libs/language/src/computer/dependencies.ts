import { IComputationRealm } from './ComputationRealm';
import { ValueLocation } from './types';
import {
  iterProgram,
  findSymbolsUsed,
  getDefinedSymbol,
  getStatement,
  stringifyLoc,
} from './utils';

export function getTargetDependencies(
  program: AST.Block[],
  targets: ValueLocation[]
) {
  const foundDependencies = [...targets];

  // Map defined names (var:A, fn:dothing) to where they're defined
  const definitionIndex = new Map<string, ValueLocation>();
  iterProgram(program, (stmt, loc) => {
    const definedSymbol = getDefinedSymbol(stmt);

    if (definedSymbol != null) {
      definitionIndex.set(definedSymbol, loc);
    }
  });

  function findDefinitionStatement(defName: string) {
    const loc = definitionIndex.get(defName);
    // Don't go to the same place twice
    definitionIndex.delete(defName);

    return loc;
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

const blockIdsToLocations = (
  blocks: AST.Block[],
  blockIds: string[]
): ValueLocation[] =>
  blocks.flatMap((block) =>
    blockIds.includes(block.id)
      ? block.args.map(
          (_stmt, statementI) => [block.id, statementI] as ValueLocation
        )
      : []
  );

export const getEvaluationPlan = (
  program: AST.Block[],
  subscriptions: string[],
  realm: IComputationRealm
) => {
  const requestedBlocks = new Set(subscriptions);
  const subbedLocations = blockIdsToLocations(program, subscriptions);
  const necessaryLocs = new Set(
    getTargetDependencies(program, subbedLocations).map(stringifyLoc)
  );

  const plan: [wasRequested: boolean, loc: ValueLocation][] = [];

  // Ensure the evaluation is ordered by statement
  iterProgram(program, (stmt, loc) => {
    const wasRequested = requestedBlocks.has(loc[0]);
    const definedHere = getDefinedSymbol(stmt);
    if (
      necessaryLocs.has(stringifyLoc(loc)) ||
      (definedHere != null && !realm.has(definedHere))
    ) {
      plan.push([wasRequested, loc]);
    }
  });

  return plan;
};
