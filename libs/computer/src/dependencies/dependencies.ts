import type { Computer } from '../computer/Computer';
import { BlockDependents, Program } from '../types';

const blockDependencies =
  (computer: Computer, program: Program) =>
  (blockId: string): BlockDependents | undefined => {
    const block = program.find((block) => block.id === blockId);
    if (!block || !block.definesVariable) {
      return undefined;
    }
    const dependents = computer.latestBlockDependents.get(block.id) ?? [];
    return {
      varName: block.definesVariable,
      dependentBlockIds: dependents,
      inBlockId: block.id,
    };
  };

export const programDependencies = (
  computer: Computer,
  program: Program,
  ...blockIds: string[]
): BlockDependents[] =>
  blockIds
    .map(blockDependencies(computer, program))
    .filter(Boolean) as BlockDependents[];

export const blocksInUse = (
  computer: Computer,
  program: Program,
  ...blockIds: string[]
): BlockDependents[] => {
  const blocksInUseForBlockIds = programDependencies(
    computer,
    program,
    ...blockIds
  );
  return blocksInUseForBlockIds.filter(
    (blockInfo) => blockInfo.dependentBlockIds.length !== 0
  );
};

export const isInUse = (
  computer: Computer,
  program: Program,
  ...blockIds: string[]
): boolean => {
  return blocksInUse(computer, program, ...blockIds).length !== 0;
};
