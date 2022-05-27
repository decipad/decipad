import Fraction from '@decipad/fraction';
import { AST } from '..';
import { getIdentifierString, isNode, isStatement } from '../utils';

const infixedFunctionNames = ['unary-', 'implicit*'];

export const astToAsciiMath = (
  node: AST.Statement | AST.FunctionDefinition
): string => {
  let printedArgs: string[];
  let fname: string;

  switch (node.type) {
    case 'literal': {
      const [, value] = node.args;
      return value instanceof Fraction
        ? value.toString()
        : JSON.stringify(value);
    }
    case 'property-access': {
      const [ref, prop] = node.args;
      return `(prop ${astToAsciiMath(ref)}.${prop})`;
    }
    case 'function-call': {
      [fname] = node.args[0].args;
      const args = node.args[1].args.map(astToAsciiMath);
      if (fname.match(/^w+$/)) {
        // polish notation
        return `${fname}(${args.join(', ')})`;
      } else {
        const [firstArg, ...restArgs] = args;
        return `${firstArg} ${fname} ${restArgs.join(' ')}`;
      }
    }
    case 'function-definition': {
      [fname] = node.args[0].args;
      const args = node.args[1].args.map((arg) => arg.args[0]);
      const body = node.args[2].args.map(astToAsciiMath);
      const bodyStr = body.length === 1 ? body[0] : `(${body.join('\n')})`;
      return `${fname} (${args.join(', ')}) = ${bodyStr}`;
    }
    case 'table': {
      fname = 'table';
      printedArgs = Array.from(node.args, (item) => {
        if (item.type === 'table-column') {
          const [colName, val] = item.args;
          return `${colName.args[0]} ${astToAsciiMath(val)}`;
        } else {
          return `...${getIdentifierString(item.args[0])}`;
        }
      });
      break;
    }
    case 'column': {
      fname = 'column';
      printedArgs = Array.from(node.args[0].args, (item) => {
        return astToAsciiMath(item);
      });
      break;
    }
    default: {
      fname = node.type;
      printedArgs = (node.args as (AST.Node | unknown)[]).flatMap(
        function printArg(a): string | string[] {
          if (isNode(a)) {
            return astToAsciiMath(a);
          } else if (Array.isArray(a)) {
            return a.flatMap(printArg);
          } else {
            return String(a);
          }
        }
      );
      return printedArgs;
    }
  }
};
