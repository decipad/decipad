import { parse, run, inferTargetStatement } from '../../language/src'
import { Replica } from './replica'

export class Computer {
  replica: Replica<SyncPadDoc>
  computationErrors: ComputationError[] | undefined
  codeBlocks: ComputerCodeBlock[] | undefined;

  constructor (replica: Replica<SyncPadDoc>) {
    this.replica = replica
  }

  reset() {
    this.computationErrors = undefined
    this.codeBlocks = undefined
  }

  async resultAt(blockId: string, line: number): Promise<ComputationResult> {
    this.compute()
    if (this.computationErrors === undefined) {
      throw new Error('expected errors to be populated after compute')
    }
    if (this.codeBlocks === undefined) {
      throw new Error('expected codeBlocks to be populated after compute')
    }
    if (this.computationErrors.length > 0) {
      return {
        errors: this.computationErrors,
        type: undefined,
        value: undefined
      }
    }

    let inBlock: AST.Block | undefined;
    let blockOffset = -1;
    for (const block of this.codeBlocks) {
      blockOffset++;
      if (block.id === blockId) {
        inBlock = block.ast as AST.Block;
        break;
      }
    }

    if (inBlock === undefined) {
      throw new Error(`no block with id ${blockId} found`);
    }

    let statementOffset = -1;
    for (const stmt of inBlock.args) {
      statementOffset++;
      if (stmt.start.line >= line && stmt.end.line <= line) {
        break;
      }
    }

    const program = this.codeBlocks.map((block) => block.ast as AST.Block);

    const location = [blockOffset, statementOffset] as [number, number];

    const type = inferTargetStatement(program, location);
    const value = await run(program, [location]);

    return {
      errors: this.computationErrors,
      type,
      value,
    };
  }

  compute() {
    if (this.computationErrors === undefined) {
      this.parseCode();
    }
  }

  parseCode() {
    const blocks: ComputerUnparsedBlock[] = [];
    this.computationErrors = []

    const doc = this.replica.getValue();

    for (const outerElem of doc) {
      for (const elem of outerElem.children) {
        if (elem.type !== 'code_block') {
          continue;
        }
        const [id, source] = idAndTextFromElem(elem);
        if (id === undefined) {
          throw new Error('every code block needs an id');
        }

        blocks.push({ id, source });
      }
    }

    let parsedBlocks: Parser.ParsedBlock[];
    try {
      parsedBlocks = parse(blocks);
    } catch (err) {
      this.computationErrors.push(err)
    }

    if (this.computationErrors.length > 0) {
      return
    }

    this.codeBlocks = parsedBlocks!.map((parsedBlock) => {
      const solutions = parsedBlock.solutions;
      if (solutions.length === 0) {
        this.computationErrors!.push({
          message: 'no solutions found for code',
          fileName: parsedBlock.id,
          lineNumber: 0, // TODO
          columnNumber: 0, // TODO
        });
      } else if (solutions.length > 1) {
        this.computationErrors!.push({
          message: `code is ambiguous`,
          fileName: parsedBlock.id,
          lineNumber: 0, // TODO
          columnNumber: 0, // TODO
        });
      }
      return {
        id: parsedBlock.id,
        ast: solutions[0],
        result: undefined,
      };
    });
  }
}

function idAndTextFromElem(elem: Sync.Node): [string, string] {
  const text = elem.children
    .map((child: { text: string }) => child.text)
    .join('\n')
    .trim();

  return [elem.id, text];
}