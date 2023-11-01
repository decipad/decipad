import { AST, parseBlock } from '@decipad/remote-computer';

interface ExpressionCodeResult {
  type: 'expression';
  expressionCode: string;
}

interface AssignmentCodeResult {
  type: 'assignment';
  varname: string;
  value: string;
}

type CodeResult = ExpressionCodeResult | AssignmentCodeResult;

export type SplitCodeResult =
  | {
      error: string;
      errorLocation: {
        line?: number;
        column?: number;
      };
    }
  | {
      error: undefined;
      blocks: CodeResult[];
    };

const getOneCodeResult = (
  statement: AST.Statement,
  allCode: string,
  start: number,
  end: number
): CodeResult => {
  const statementCode = allCode.slice(start, end);
  switch (statement.type) {
    case 'assign':
    case 'function-definition':
    case 'table-column-assign':
    case 'table':
    case 'matrix-assign':
    case 'categories': {
      const [varname, ...expression] = statementCode.split('=');
      return {
        type: 'assignment',
        varname,
        value: expression.join('='),
      };
    }
  }
  return {
    type: 'expression',
    expressionCode: statementCode.trim(),
  };
};

export const splitCode = (code: string): SplitCodeResult => {
  const block = parseBlock(code);

  const { error } = block;
  if (error) {
    return {
      error: error.message,
      errorLocation: {
        line: error.line,
        column: error.column,
      },
    };
  }
  return {
    error: undefined,
    blocks: block.solution.args.flatMap((statement) => {
      if (!statement.start || !statement.end) {
        return [];
      }
      return [
        getOneCodeResult(
          statement,
          code,
          statement.start.char,
          statement.end.char + 1
        ),
      ];
    }),
  };
};
