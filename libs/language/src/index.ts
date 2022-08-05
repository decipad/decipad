/* istanbul ignore file: just config and re-export */
import { operators } from './builtins';
import { Value } from './interpreter/Value';
import {
  build as t,
  SerializedType,
  serializeType,
  Type,
  Unit,
  Units,
  units,
} from './type';

export { ExternalData } from './data';
export { parseUTCDate, stringifyDate, Time } from './date';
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
} from './infer';
export type { Context } from './infer';
export {
  CompareValues,
  evaluateStatement,
  isColumnLike,
  Realm,
  runBlock,
  RuntimeError,
} from './interpreter';
export type { ColumnLike, Interpreter, Value } from './interpreter';
export {
  Column,
  Date,
  fromJS,
  Range,
  Row,
  Scalar,
  Table,
} from './interpreter/Value';
export { AST, parse, parseBlock, Parser, SyntaxError } from './parser';
export { prettyPrintAST } from './parser/utils';
export * from './pluralize';
export { previousRefSymbols } from './previous-ref';
export { serializeResult, validateResult } from './result';
export * as Result from './result';
export * from './run';
export {
  build as buildType,
  convertToMultiplierUnit,
  deserializeType,
  deserializeUnit,
  InferError,
  inverseExponent,
  normalizeUnitsOf,
  pluralizeUnit,
  serializeType,
  serializeUnit,
  simplifyUnits,
  Type,
} from './type';
export type {
  ErrSpec,
  FUnit,
  FUnits,
  SerializedType,
  SerializedTypeKind,
  SerializedTypes,
  SerializedUnits,
  TUnit,
  TUnits,
} from './type';
export * from './units';
export {
  DEFAULT_PRECISION,
  isAssignment,
  isExpression,
  MAX_PRECISION,
  n as astNode,
  safeNumberForPrecision,
  walkAst,
} from './utils';
export { units };
export type { Unit, Units };

export interface InjectableExternalData {
  type: Type;
  value: Value;
}
export type ExternalDataMap = Map<string, InjectableExternalData>;

export interface AutocompleteName {
  kind: 'function' | 'variable' | 'column';
  type: SerializedType;
  name: string;
}

let cachedBuiltins: AutocompleteName[] | null = null;
/* Always returns the same array. It's a function, so as to avoid an import cycle */
export const getBuiltinsForAutocomplete = (): AutocompleteName[] => {
  if (!cachedBuiltins) {
    cachedBuiltins = Object.entries(operators).flatMap(([name, operator]) => {
      if (operator.operatorKind) {
        return [];
      }
      return {
        kind: 'function',
        type: serializeType(t.functionPlaceholder(name, undefined)),
        name,
      };
    });
  }

  return cachedBuiltins;
};
