import type { ProgramBlock } from '@decipad/computer-interfaces';
import type { ClientWorkerContext } from '@decipad/remote-computer-worker/client';
import { decodeAST } from './decodeAST';
import type { SerializedProgramBlock } from '../types/serializedTypes';

export const decodeRootProgramBlock = (
  _ctx: ClientWorkerContext,
  _block: SerializedProgramBlock
): ProgramBlock | undefined => {
  const { programBlock } = _block;
  if (programBlock?.type === 'identified-block') {
    return {
      ...programBlock,
      block: decodeAST(programBlock.block),
    };
  }
  return programBlock;
};
