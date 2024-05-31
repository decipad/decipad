import type { ProgramBlock } from '@decipad/computer-interfaces';
import { encodeAST } from './encodeAST';

export const encodeProgramBlock = <TBlock extends ProgramBlock>(
  block: TBlock
): ProgramBlock => {
  if (block.type === 'identified-block') {
    return {
      ...block,
      block: encodeAST(block.block),
    };
  }
  return block;
};
