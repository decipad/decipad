/* istanbul ignore file: just config and re-export */

import { operators } from '@decipad/language-builtins';
import {
  serializeType,
  type Result,
  type SerializedType,
  buildType as t,
} from '@decipad/language-types';

export { stringifyDate, Time, getDateFromAstForm } from './date';
export {
  identifierRegExpGlobal,
  STATEMENT_SEP_TOKEN_TYPE,
  tokenize,
  tokenRules,
} from './grammar';
export type { Token } from './grammar';
export * from './grammar/containmentCounting';
export {
  inferBlock,
  inferExpression,
  inferProgram,
  inferStatement,
  makeContext,
  initialInferStats,
} from './infer';
export type { Context, ContextStats } from './infer';
export { tableValueToTableResultValue } from './value';
export {
  evaluateStatement,
  Realm,
  runBlock,
  initialInterpreterStats,
} from './interpreter';
export type { InterpreterStats } from './interpreter';
export {
  AST,
  parse,
  decilang,
  parseBlock,
  parseStatement,
  parseExpression,
  Parser,
  SyntaxError,
} from './parser';
export { prettyPrintAST } from './parser/utils';
export { previousRefSymbols } from './previous-ref';
export { serializeResult } from './result';
export * as Result from './result';
export { validateResult } from './validateResult';
export * from './run';
export {
  DEFAULT_PRECISION,
  isAssignment,
  isExpression,
  isIdentifier,
  MAX_PRECISION,
  n as astNode,
  safeNumberForPrecision,
  walkAst,
  mutateAst,
  isStatement,
} from './utils';
export { materializeResult } from './utils/materializeResult';
export * from './simpleValues';

export type ExternalDataMap = Map<string, Result.Result>;

export interface AutocompleteName {
  kind: 'function' | 'variable' | 'column';
  syntax?: string;
  example?: string;
  formulaGroup?: string;
  type: SerializedType;
  name: string;
  inTable?: string;
  explanation?: string;
  blockId?: string;
  columnId?: string;
  isLocal?: boolean;
}

let cachedBuiltins: AutocompleteName[] | null = null;
/* Always returns the same array. It's a function, so as to avoid an import cycle */
export const getBuiltinsForAutocomplete = (): AutocompleteName[] => {
  if (!cachedBuiltins) {
    cachedBuiltins = Object.entries(operators).flatMap(([name, operator]) => {
      if (operator.operatorKind || operator.hidden) {
        return [];
      }
      return {
        kind: 'function',
        type: serializeType(t.functionPlaceholder(name, undefined)),
        name,
        blockId: undefined,
        explanation: operator.explanation,
        example: operator.example,
        syntax: operator.syntax,
        formulaGroup: operator.formulaGroup,
      };
    });
  }

  return cachedBuiltins;
};
