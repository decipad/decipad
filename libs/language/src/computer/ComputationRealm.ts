import { dequal } from 'dequal';
import { makeContext as makeInferContext } from '../infer';
import { Realm } from '../interpreter';
import { getDependents } from './dependents';
import { ValueLocation } from './types';
import {
  parseDefName,
  getDefinedSymbolAt,
  iterProgram,
  getDefinedSymbol,
  getSomeBlockLocations,
  findAssignmentsToSymbols,
  LocationSet,
} from './utils';

const getChangedBlocks = (oldBlocks: AST.Block[], newBlocks: AST.Block[]) =>
  oldBlocks.flatMap((prev) => {
    const unchanged = newBlocks.some(
      (block) => block.id === prev.id && dequal(prev, block)
    );

    return unchanged ? [] : [prev.id];
  });

const getReassignedSymbols = (program: AST.Block[]) => {
  const reassigned = new Set<string>();
  const seen = new Set<string>();

  iterProgram(program, (stmt) => {
    const sym = getDefinedSymbol(stmt);

    if (sym != null) {
      if (seen.has(sym)) {
        reassigned.add(sym);
      }

      seen.add(sym);
    }
  });

  return reassigned;
};

/**
 * If any variable is reassigned, every assignment to it gets marked here
 */
export const findReassignments = (
  oldProgram: AST.Block[],
  newProgram: AST.Block[]
) => {
  const reassigned = new Set([
    ...getReassignedSymbols(oldProgram),
    ...getReassignedSymbols(newProgram),
  ]);

  return findAssignmentsToSymbols(oldProgram, reassigned);
};

export class ComputationRealm {
  interpreterRealm = new Realm();
  inferContext = makeInferContext();
  locCache: LocationSet;

  constructor(locations?: ValueLocation[]) {
    this.locCache = new LocationSet(locations);
  }

  evictCache(oldBlocks: AST.Block[], newBlocks: AST.Block[]) {
    const changedBlockIds = getChangedBlocks(oldBlocks, newBlocks);
    const dirtyLocs = new LocationSet([
      ...getSomeBlockLocations(oldBlocks, changedBlockIds),
      ...findReassignments(oldBlocks, newBlocks),
    ]);

    // evict all which are surely dirty (changed code, reassignments)
    for (const loc of dirtyLocs) {
      this.evictStatement(oldBlocks, loc);
    }

    // evict all dependents
    for (const loc of getDependents(oldBlocks, [...dirtyLocs])) {
      this.evictStatement(oldBlocks, loc);
    }
  }

  evictStatement(program: AST.Block[], loc: ValueLocation) {
    this.locCache.delete(loc);

    const sym = getDefinedSymbolAt(program, loc);
    if (sym) {
      const [type, name] = parseDefName(sym);

      if (type === 'var') {
        this.interpreterRealm.stack.delete(name);
        this.inferContext.stack.delete(name);
      } else {
        this.interpreterRealm.functions.delete(name);
        this.inferContext.functionDefinitions.delete(name);
      }
    }
  }

  hasInCache(loc: ValueLocation) {
    return this.locCache.has(loc);
  }

  markAsCached(loc: ValueLocation) {
    this.locCache.add(loc);
  }
}
