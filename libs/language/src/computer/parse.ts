import { parseBlock } from '../parser';
import { IdentifiedBlock, IdentifiedError } from './types';

export type ParseRet = IdentifiedBlock | IdentifiedError;

const wrappedParse = ({ id, source }: Parser.UnparsedBlock): ParseRet => {
  try {
    const parsed = parseBlock({ id, source });

    if (parsed.solutions.length !== 1) {
      throw new Error('Syntax error');
    }

    return {
      type: 'identified-block',
      id,
      source,
      block: {
        ...parsed.solutions[0],
        // AST.Block doesn't *really* have an ID :(
        id: id,
      },
    };
  } catch (error) {
    return {
      type: 'identified-error',
      id,
      source,
      error,
    };
  }
};

export const updateParse = (
  program: Parser.UnparsedBlock[],
  cached?: ParseRet[]
): ParseRet[] => {
  const getCachedAST = (block: Parser.UnparsedBlock) =>
    cached?.find(
      (prev) => prev.id === block.id && prev.source === block.source
    );

  return program.map((block) => getCachedAST(block) ?? wrappedParse(block));
};
