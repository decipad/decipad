import nearley from 'nearley';

import { n } from '../utils';
import * as AST from './ast-types';
import * as Parser from './parser-types';
import { compiledGrammar } from '../grammar';
import { ParserNode } from './types';
import { sourceMapDecorator } from './source-map-decorator';

export { AST, Parser, n };

const grammar = nearley.Grammar.fromCompiled(compiledGrammar);

export function parseBlock({
  source,
  id,
}: Parser.UnparsedBlock): Parser.ParsedBlock {
  const ensureId = (block: AST.Block) => ({ ...block, id });

  if (source.trim() === '') {
    return { id, solutions: [ensureId(n('block'))], errors: [] };
  } else {
    const parser = new nearley.Parser(grammar);
    parser.feed(source.trimEnd());
    parser.finish();

    const solutions = (parser.results as ParserNode[])
      .map(sourceMapDecorator(source))
      .map(ensureId);

    return { id, solutions, errors: [] };
  }
}

export function parse(blocks: Parser.UnparsedBlock[]): Parser.ParsedBlock[] {
  return blocks.map((block) => {
    try {
      return parseBlock(block);
    } catch (err) {
      return {
        id: block.id,
        solutions: [],
        errors: [fromParseError(block.id, err as Error)],
      };
    }
  });
}

function fromParseError(blockId: string, err: Error): Parser.ParserError {
  const messageParts = err.message.split('\n');
  const mainMessage = messageParts[0];

  const matches = mainMessage.match(/Syntax error at line (\d) col (\d)/);

  return {
    message: matches === null ? err.message : matches[0],
    details: messageParts.slice(2).join('\n'),
    fileName: blockId,
    lineNumber: Number(matches === null ? 0 : matches[1]),
    columnNumber: Number(matches === null ? 0 : matches[2]),
  };
}
