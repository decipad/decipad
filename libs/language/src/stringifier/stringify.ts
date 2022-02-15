import { AST, Time } from '..';
import { getIdentifierString, pairwise } from '../utils';

const timeSeparators: Record<string, [number, string]> = {
  year: [4, ''],
  month: [2, '-'],
  day: [2, '-'],
  hour: [2, 'T'],
  minute: [2, ':'],
  second: [2, ':'],
  millisecond: [3, '.'],
};

const precedence: { [op: string]: number } = {
  or: 9,
  '||': 9,
  and: 8,
  '&&': 8,
  '==': 7,
  '!=': 7,
  '>': 6,
  '<': 6,
  '<=': 6,
  '>=': 6,
  '+': 5,
  '-': 5,
  '/': 4,
  '*': 4,
  '%': 4,
  contains: 4,
  '**': 3,
  '^': 3,
};

const isBinop = (node: AST.FunctionCall | null): node is AST.FunctionCall =>
  node != null && ['*', '**', '/', '^'].includes(node.args[0].args[0]);

export const stringifyAST = (
  node: AST.Node,
  parentOp: AST.FunctionCall | null = null,
  opLevel = 0
): string => {
  switch (node.type) {
    case 'block': {
      return node.args.map((stmt) => stringifyAST(stmt)).join('\n');
    }

    case 'literal': {
      const [type, value] = node.args;
      return type === 'string' ? JSON.stringify(value) : `${value}`;
    }

    case 'date': {
      let date = `date(`;

      for (const [type, value] of pairwise<Time.Unit, bigint>(node.args)) {
        const [digitCount, sep] = timeSeparators[type] ?? [];
        if (sep != null) {
          date += `${sep}${String(value).padStart(digitCount, '0')}`;
        }
      }

      return `${date})`;
    }

    case 'ref': {
      return node.args[0];
    }

    case 'function-call': {
      const [funcRef, { args: funcArgList }] = node.args;
      const op = getIdentifierString(funcRef);

      const [left, right] = funcArgList.map((arg) =>
        stringifyAST(arg, node, opLevel + 1)
      );

      let needParens = false;

      if (isBinop(parentOp)) {
        const parentRight = parentOp.args[1].args[1];
        const parentOperator = parentOp.args[0].args[0];
        const pp = precedence[parentOperator];
        const sp = precedence[op];

        needParens = pp < sp || (pp === sp && node === parentRight);
      }

      const useSpaceMul =
        op === '*' && !parentOp && funcArgList[0].type === 'literal';
      const operation = useSpaceMul
        ? `${left} ${right}`
        : `${left} ${op} ${right}`;

      return needParens ? `(${operation})` : operation;
    }

    default: {
      throw new Error(`unsupported stringification of node "${node.type}"`);
    }
  }
};
