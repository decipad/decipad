import type {
  ComputeDeltaRequest,
  ComputerProgram,
  Program,
} from '@decipad/computer-interfaces';

export const updateProgram = (
  program: ComputerProgram,
  delta: ComputeDeltaRequest
): Program => {
  const blocks = new Map(program.asBlockIdMap);
  delta.upsert?.forEach((upsert) => {
    blocks.set(upsert.id, upsert);
  });
  delta.remove?.forEach((remove) => {
    blocks.delete(remove);
  });
  const extraBlocks = delta.extraBlockChanges;
  if (extraBlocks) {
    for (const [, newOrChangedBlocks] of extraBlocks.upsert ?? []) {
      for (const block of newOrChangedBlocks) {
        blocks.set(block.id, block);
      }
    }
    for (const id of extraBlocks.remove ?? []) {
      blocks.delete(id);
    }
  }

  return Array.from(blocks.values());
};
