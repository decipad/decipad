import omit from 'lodash.omit';
import type { ProgramBlock } from '@decipad/computer-interfaces';
import type { SerializedProgramBlock } from '../types/serializedTypes';
import { encodeAST } from './encodeAST';

export const encodeProgramBlock = (
  block: ProgramBlock
): SerializedProgramBlock => {
  if (block.type === 'identified-block') {
    return {
      ...block,
      block: encodeAST(block.block),
    };
  }
  if (block.type === 'identified-error' && block.errorKind === 'parse-error') {
    return {
      ...block,
      error: {
        ...block.error,
        token: block.error?.token
          ? {
              ...omit(block.error.token, 'toString', 'tokenToString'),
            }
          : undefined,
      },
    };
  }
  return block;
};
