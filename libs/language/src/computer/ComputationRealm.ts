import { dequal } from 'dequal';
import { makeContext as makeInferContext } from '../infer';
import { Realm } from '../interpreter';
import { getDependents } from './dependents';
import { InBlockResult, ValueLocation } from './types';
import {
  parseDefName,
  getDefinedSymbolAt,
  iterProgram,
  getDefinedSymbol,
  getSomeBlockLocations,
  getAllSymbolsDefined,
  setIntersection,
  LocationSet,
  LocationMap,
  findSymbolsUsed,
} from './utils';

export const getChangedBlocks = (
  oldBlocks: AST.Block[],
  newBlocks: AST.Block[]
) =>
  oldBlocks.flatMap((prev) => {
    const unchanged = newBlocks.some(
      (block) => block.id === prev.id && dequal(prev, block)
    );

    return unchanged ? [] : [prev.id];
  });

const findSymbolErrorsInProgram = (program: AST.Block[]) => {
  const reassigned = new Set<string>();
  const maybeUsedBeforeDef = new Set<string>();
  const seen = new Set<string>();

  iterProgram(program, (stmt) => {
    for (const usedSym of findSymbolsUsed(stmt)) {
      if (!seen.has(usedSym)) {
        maybeUsedBeforeDef.add(usedSym);
      }
    }

    const sym = getDefinedSymbol(stmt);
    if (sym != null) {
      if (seen.has(sym)) {
        reassigned.add(sym);
      }

      seen.add(sym);
    }
  });

  // It's only used before def, if it's actually defined
  const usedBeforeDef = setIntersection(maybeUsedBeforeDef, seen);

  return new Set([...reassigned, ...usedBeforeDef]);
};

/**
 * Find reassigned variables, variables being used before being defined
 */
export const findSymbolErrors = (
  oldProgram: AST.Block[],
  newProgram: AST.Block[]
) =>
  new Set([
    ...findSymbolErrorsInProgram(oldProgram),
    ...findSymbolErrorsInProgram(newProgram),
  ]);

export const findSymbolsAffectedByChange = (
  oldBlocks: AST.Block[],
  newBlocks: AST.Block[]
) => {
  const changedBlockIds = getChangedBlocks(oldBlocks, newBlocks);

  const codeWhichChanged = [...oldBlocks, ...newBlocks].filter(
    (block) =>
      changedBlockIds.includes(block.id) ||
      !oldBlocks.some((b) => b.id === block.id)
  );
  const affectedSymbols = new Set(getAllSymbolsDefined(codeWhichChanged));

  return affectedSymbols;
};

export const getStatementsToEvict = (
  oldBlocks: AST.Block[],
  newBlocks: AST.Block[]
) => {
  const changedBlockIds = getChangedBlocks(oldBlocks, newBlocks);

  const dirtyLocs = new LocationSet(
    getSomeBlockLocations(oldBlocks, changedBlockIds)
  );

  const dirtySymbols = new Set([
    ...findSymbolsAffectedByChange(oldBlocks, newBlocks),
    ...findSymbolErrors(oldBlocks, newBlocks),
  ]);

  const dependentsOfBlocksAndSymbols = getDependents(
    oldBlocks,
    [...dirtyLocs],
    dirtySymbols
  );

  for (const dep of dependentsOfBlocksAndSymbols) {
    dirtyLocs.add(dep);
  }

  const toEvict: ValueLocation[] = [];

  iterProgram(oldBlocks, (_, loc) => {
    if (dirtyLocs.has(loc)) {
      toEvict.push(loc);
    }
  });

  return toEvict;
};

type CacheContents = InBlockResult | null;
export class ComputationRealm {
  interpreterRealm = new Realm();
  inferContext = makeInferContext();
  locCache = new LocationMap<CacheContents>();
  errorLocs = new LocationSet();

  evictCache(oldBlocks: AST.Block[], newBlocks: AST.Block[]) {
    for (const loc of this.errorLocs) {
      this.evictStatement(oldBlocks, loc);
    }

    for (const loc of getStatementsToEvict(oldBlocks, newBlocks)) {
      this.evictStatement(oldBlocks, loc);
    }
  }

  evictStatement(program: AST.Block[], loc: ValueLocation) {
    this.errorLocs.delete(loc);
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

  getFromCache(loc: ValueLocation) {
    return this.locCache.get(loc) ?? null;
  }

  addToCache(loc: ValueLocation, result: CacheContents) {
    if (result?.valueType?.errorCause == null) {
      this.locCache.set(loc, result);
    } else {
      this.errorLocs.add(loc);
    }
  }
}
