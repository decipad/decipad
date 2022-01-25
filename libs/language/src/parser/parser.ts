import nearley, { Parser as NearleyParser } from 'nearley';
import { compiledGrammar } from '../grammar';
import { ParserNode } from './types';
import { sourceMapDecorator } from './source-map-decorator';
import { AST, prettyPrintAST } from '..';
import { SyntaxError } from './SyntaxError';

const grammar = nearley.Grammar.fromCompiled(compiledGrammar);

export class Parser extends NearleyParser {
  reportErrorCommon(this: Parser, lexerMessage: string, tokenDisplay): string {
    const lines: string[] = [];
    lines.push(lexerMessage);
    const lastColumnIndex = this.table.length - 2;
    const lastColumn = this.table[lastColumnIndex];
    const expectantStates = lastColumn.states.filter((state) => {
      const nextSymbol = state.rule.symbols[state.dot];
      return nextSymbol && typeof nextSymbol !== 'string';
    });

    if (expectantStates.length === 0) {
      lines.push(
        `Unexpected ${tokenDisplay}. I did not expect any more input. Here is the state of my parse table:\n`
      );
      this.displayStateStack(lastColumn.states, lines);
    } else {
      lines.push(
        `Unexpected ${tokenDisplay}. Instead, I was expecting to see one of the following:\n`
      );
      // Display a "state stack" for each expectant state
      // - which shows you how this state came to be, step by step.
      // If there is more than one derivation, we only display the first one.
      const stateStacks = expectantStates.map((state) => {
        return this.buildFirstStateStack(state, []) || [state];
      }, this);
      // Display each state that is expecting a terminal symbol next.
      lines.push(
        stateStacks
          .map((stateStack) => {
            const state = stateStack[0];
            const nextSymbol = state.rule.symbols[state.dot];
            return this.getSymbolDisplay(nextSymbol);
          })
          .join(', ')
      );
    }
    lines.push('');
    console.log(lines);
    return lines.join('\n');
  }
}

function tryParse(source: string): ParserNode[] {
  const parser = new Parser(grammar);
  parser.feed(source);
  parser.finish();

  const solutions: ParserNode[] = (parser.results as ParserNode[]).map(
    sourceMapDecorator(source)
  ) as ParserNode[];

  if (solutions.length > 1) {
    solutions.forEach((solution) => {
      console.error(prettyPrintAST(solution as AST.Node));
    });

    // If this ever happens, it's a problem with the grammar
    throw new SyntaxError('panic: multiple solutions');
  }

  if (solutions.length === 0) {
    throw new SyntaxError('No solutions');
  }

  return solutions;
}

export function parse(source: string): ParserNode[] {
  try {
    return tryParse(source);
  } catch (err) {
    if (!(err instanceof SyntaxError)) {
      throw SyntaxError.from(err as Error);
    }
    throw err;
  }
}
