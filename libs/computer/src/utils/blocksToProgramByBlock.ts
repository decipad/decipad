import type { AST } from '..';
import type { ProgramByBlock } from '../types';

export const blocksToProgramByBlock = (blocks: AST.Block[]): ProgramByBlock =>
  new Map(blocks.map((block) => [block.id, block]));
