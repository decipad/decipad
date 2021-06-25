import { parseBlock } from '../parser';
import { IdentifiedBlock, IdentifiedError } from './types';

const wrappedParse = (
  program: Parser.UnparsedBlock
): IdentifiedBlock | IdentifiedError => {
  try {
    const parsed = parseBlock(program);

    if (parsed.solutions.length !== 1) {
      throw new Error('Syntax error');
    }

    return {
      id: program.id,
      source: program.source,
      block: parsed.solutions[0],
    };
  } catch (error) {
    return {
      id: program.id,
      source: program.source,
      error,
    };
  }
};

export const updateParse = (
  program: Parser.UnparsedBlock[],
  cached?: (IdentifiedBlock | IdentifiedError)[]
): (IdentifiedBlock | IdentifiedError)[] => {
  const getCachedAST = (block: Parser.UnparsedBlock) =>
    cached?.find(
      (prev) => prev.id === block.id && prev.source === block.source
    );

  return program.map((block) => getCachedAST(block) ?? wrappedParse(block));
};
