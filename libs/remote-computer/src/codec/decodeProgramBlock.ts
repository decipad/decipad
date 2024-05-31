import type { ProgramBlock } from '@decipad/computer-interfaces';

export const decodeProgramBlock = async <TBlock extends ProgramBlock>(
  block: TBlock
): Promise<ProgramBlock> => {
  if (block.type === 'identified-block') {
    return {
      ...block,
      block: await decodeAST(block.block),
    };
  }
  return block;
};
