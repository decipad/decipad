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
  return Array.from(blocks.values());
};
