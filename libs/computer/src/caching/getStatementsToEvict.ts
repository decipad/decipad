import { AST, ExternalDataMap } from '@decipad/language';
import { dequal } from 'dequal';
import { getDependents } from './dependents';
import {
  findSymbolsUsed,
  getAllSymbolsDefined,
  getDefinedSymbol,
  getExistingBlockIds,
  iterProgram,
  setIntersection,
} from '../utils';
import { areBlocksEqual } from './areBlocksEqual';
import { Blocks, ProgramByBlock } from '../types';

const getChangedMapKeys = <T>(
  oldMap: Map<string, T>,
  newMap: Map<string, T>,
  equals: (a: T | undefined, b: T | undefined) => boolean
): string[] => {
  const allKeys = new Set(
    Array.from(oldMap.keys()).concat(Array.from(newMap.keys()))
  );

  return Array.from(allKeys).filter((key) => {
    const oldVal = oldMap.get(key);
    const newVal = newMap.get(key);

    return !equals(oldVal, newVal);
  });
};

export const getChangedBlocks = (
  oldBlocks: ProgramByBlock,
  newBlocks: ProgramByBlock
) => new Set(getChangedMapKeys(oldBlocks, newBlocks, areBlocksEqual));

/**
 * Find reassigned variables, variables being used before being defined
 */
export const findSymbolErrors = (program: AST.Block[]) => {
  const reassigned = new Set<string>();
  const maybeUsedBeforeDef = new Set<string>();
  const seenDefinitions = new Set<string>();

  iterProgram(program, (stmt) => {
    const sym = getDefinedSymbol(stmt, true);

    for (const usedSym of findSymbolsUsed(stmt)) {
      if (sym === usedSym) continue;

      if (!seenDefinitions.has(usedSym)) {
        maybeUsedBeforeDef.add(usedSym);
      }
    }

    if (sym != null) {
      if (seenDefinitions.has(sym)) {
        reassigned.add(sym);
      }

      seenDefinitions.add(sym);
    }
  });

  // It's only used before def, if it's actually defined
  const usedBeforeDef = setIntersection(maybeUsedBeforeDef, seenDefinitions);

  return new Set([...reassigned, ...usedBeforeDef]);
};

export const findSymbolsAffectedByChange = (
  oldBlocks: ProgramByBlock,
  newBlocks: ProgramByBlock
) => {
  const changedBlockIds = getChangedBlocks(oldBlocks, newBlocks);

  const codeWhichChanged = Array.from(oldBlocks.values())
    .concat(Array.from(newBlocks.values()))
    .filter(
      (block) => changedBlockIds.has(block.id) || !oldBlocks.has(block.id)
    );
  const affectedSymbols = new Set(getAllSymbolsDefined(codeWhichChanged));

  return affectedSymbols;
};

export interface GetStatementsToEvictArgs {
  oldBlocks: Blocks;
  newBlocks: Blocks;
  oldExternalData?: ExternalDataMap;
  newExternalData?: ExternalDataMap;
}

export const getStatementsToEvict = ({
  oldBlocks,
  newBlocks,
  oldExternalData = new Map(),
  newExternalData = new Map(),
}: GetStatementsToEvictArgs) => {
  const changedBlockIds = getChangedBlocks(oldBlocks.map, newBlocks.map);

  const dirtyLocs = new Set(
    getExistingBlockIds(oldBlocks.map, changedBlockIds)
  );

  const dirtySymbols = new Set([
    ...getChangedMapKeys(oldExternalData, newExternalData, dequal),
    ...findSymbolsAffectedByChange(oldBlocks.map, newBlocks.map),
    ...findSymbolErrors(oldBlocks.array),
    ...findSymbolErrors(newBlocks.array),
  ]);

  const dependentsOfBlocksAndSymbols = getDependents(
    oldBlocks.array,
    oldBlocks.map,
    Array.from(dirtyLocs),
    dirtySymbols
  );

  for (const dep of dependentsOfBlocksAndSymbols) {
    dirtyLocs.add(dep);
  }

  const toEvict = oldBlocks.array.flatMap((b) =>
    dirtyLocs.has(b.id) ? b.id : []
  );

  return toEvict;
};
