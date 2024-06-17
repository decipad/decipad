import type { AST, ExternalDataMap } from '@decipad/language-interfaces';
import { dequal } from '@decipad/utils';
import type { ComputerProgram } from '@decipad/computer-interfaces';
import { getDependents } from './dependents';
import {
  findSymbolsUsed,
  getAllSymbolsDefined,
  getDefinedSymbol,
  getExistingBlockIds,
  iterProgram,
  setIntersection,
} from '../utils';
import { areProgramBlocksEqual } from './areBlocksEqual';

export const getChangedMapKeys = <T>(
  oldMap: ReadonlyMap<string, T>,
  newMap: ReadonlyMap<string, T>,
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

const programToBlocks = (program: ComputerProgram): AST.Block[] =>
  program.asSequence.map((pb) => pb.block).filter(Boolean) as AST.Block[];

const getArtificialBlockIds = (program: ComputerProgram): string[] =>
  program.asSequence.filter((p) => p.isArtificial).map((b) => b.id);

export const getChangedBlocks = (
  oldProgram: ComputerProgram,
  newProgram: ComputerProgram
): Set<string> => {
  const oldBlocksMap = oldProgram.asBlockIdMap;
  const newBlocksMap = newProgram.asBlockIdMap;

  const changedNameBlockIds = newProgram.asSequence
    .filter((newBlock) => {
      if (newBlock.definesVariable) {
        const old = oldBlocksMap.get(newBlock.id);
        if (old && old.definesVariable !== newBlock.definesVariable) {
          return true;
        }
      }
      if (newBlock.definesTableColumn) {
        const old = oldBlocksMap.get(newBlock.id);
        if (
          old?.definesTableColumn &&
          !dequal(old?.definesTableColumn, newBlock.definesTableColumn)
        ) {
          return true;
        }
      }
      return false;
    })
    .map((pb) => pb.id);

  return new Set([
    ...changedNameBlockIds,
    ...getChangedMapKeys(oldBlocksMap, newBlocksMap, areProgramBlocksEqual),
  ]);
};

/**
 * Find reassigned variables, variables being used before being defined
 */
export const findSymbolErrors = (
  program: AST.Block[],
  artificialBlockIds: Set<string>
) => {
  const reassigned = new Set<string>();
  const maybeUsedBeforeDef = new Set<string>();
  const seenDefinitions = new Set<string>();

  const nonArtificialProgram = program.filter(
    (p) => !artificialBlockIds.has(p.id)
  );

  iterProgram(nonArtificialProgram, (stmt) => {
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
  oldBlocks: AST.Block[],
  newBlocks: AST.Block[],
  changedBlockIds: Set<string>
) => {
  const codeWhichChanged = Array.from(oldBlocks)
    .concat(Array.from(newBlocks))
    .filter(
      (block) =>
        changedBlockIds.has(block.id) ||
        !oldBlocks.some((b) => b.id === block.id)
    );
  return new Set(getAllSymbolsDefined(codeWhichChanged));
};

export interface GetStatementsToEvictArgs {
  oldProgram: ComputerProgram;
  newProgram: ComputerProgram;
  oldExternalData?: ExternalDataMap;
  newExternalData?: ExternalDataMap;
}

export const getStatementsToEvict = ({
  oldProgram,
  newProgram,
  oldExternalData = new Map(),
  newExternalData = new Map(),
}: GetStatementsToEvictArgs) => {
  const changedBlockIds = getChangedBlocks(oldProgram, newProgram);

  const oldArtificialBlockIds = getArtificialBlockIds(oldProgram);
  const newArtificialBlockIds = getArtificialBlockIds(newProgram);

  const old = programToBlocks(oldProgram);
  const nu = programToBlocks(newProgram);
  const dirtyLocs = new Set(getExistingBlockIds(old, changedBlockIds));

  const dirtySymbols = new Set([
    ...getChangedMapKeys(oldExternalData, newExternalData, dequal),
    ...findSymbolsAffectedByChange(old, nu, changedBlockIds),
    ...findSymbolErrors(old, new Set(oldArtificialBlockIds)),
    ...findSymbolErrors(nu, new Set(newArtificialBlockIds)),
  ]);

  const dependentsOfBlocksAndSymbols = getDependents(
    old,
    Array.from(dirtyLocs),
    dirtySymbols
  );

  for (const dep of dependentsOfBlocksAndSymbols) {
    dirtyLocs.add(dep);
  }

  return old.flatMap((b) => (dirtyLocs.has(b.id) ? b.id : []));
};
