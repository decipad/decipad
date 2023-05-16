import { AST } from '..';
import { Blocks } from '../types';
import { blocksToProgramByBlock } from './blocksToProgramByBlock';

export const blockArrayToBlocks = (blocks: AST.Block[]): Blocks => ({
  array: blocks,
  map: blocksToProgramByBlock(blocks),
});
