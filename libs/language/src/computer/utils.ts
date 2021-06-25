import { walk, getIdentifierString, getDefined } from '../utils';
import { ValueLocation } from './types';

export const getStatement = (
  program: AST.Block[],
  [blockIdx, stmtIdx]: ValueLocation
): AST.Statement => {
  return getDefined(
    program[blockIdx]?.args[stmtIdx],
    `ComputationGraph: Could not find location [${blockIdx}, ${stmtIdx}]`
  );
};

export const iterProgram = (
  program: AST.Block[],
  fn: (stmt: AST.Statement, loc: [number, number]) => void
) => {
  program.forEach((block, blockIndex) => {
    block.args.forEach((statement, statementIndex) => {
      fn(statement, [blockIndex, statementIndex]);
    });
  });
};

export const getSymbol = (stmt: AST.Statement) => {
  switch (stmt.type) {
    case 'assign':
      return 'var:' + getIdentifierString(stmt.args[0]);
    case 'function-definition':
      return 'fn:' + getIdentifierString(stmt.args[0]);
    default:
      return null;
  }
};

export const getReferredSymbol = (node: AST.Node) => {
  switch (node.type) {
    case 'ref':
      return 'var:' + getIdentifierString(node);
    case 'funcref':
      return 'fn:' + getIdentifierString(node);
    default:
      return null;
  }
};

export const parseDefName = (sym: string): ['var' | 'fn', string] => {
  const [type, rest] = getDefined(sym.match(/^(var|fn):(.*)$/));

  return [type as 'var' | 'fn', rest];
};

export const findSymbolsUsed = (stmt: AST.Statement) => {
  const symbols: string[] = [];

  walk(stmt, (node) => {
    const sym = getReferredSymbol(node);
    if (sym != null) symbols.push(sym);
  });

  return symbols;
};
