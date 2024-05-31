import type { ProgramBlock } from '@decipad/computer-interfaces';
import { decodeAST } from './decodeAST';

export const decodeProgramBlock = <TBlock extends ProgramBlock>(
  block: TBlock
): ProgramBlock => {
  if (block.type === 'identified-block') {
    return {
      ...block,
      block: decodeAST(block.block),
    };
  }
  return block;
};
