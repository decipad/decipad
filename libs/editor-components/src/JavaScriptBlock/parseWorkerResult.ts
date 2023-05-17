import { AST, parseStatement } from '@decipad/computer';
import { ParsedStatement } from 'libs/language/src/parser/parser-types';
import { isArraySameObject } from './isArraySameObject';

export function parseWorkerResult(result: string): AST.Node | undefined {
  try {
    const parsedResult = JSON.parse(result);
    let stmt: ParsedStatement | undefined;

    switch (typeof parsedResult) {
      case 'undefined':
      case 'function':
      case 'symbol':
        return undefined;
      case 'string':
        stmt = parseStatement(`jsblock="${parsedResult}"`);
        break;
      case 'number':
        stmt = parseStatement(`jsblock=${parsedResult}`);
        break;
      case 'object':
        if (!Array.isArray(parsedResult)) return undefined;
        const isValid = isArraySameObject(parsedResult);
        if (!isValid) return undefined;
        break;
    }

    if (!stmt || stmt.error) return undefined;
    return stmt.solution;
  } catch (err) {
    return undefined;
  }
}
