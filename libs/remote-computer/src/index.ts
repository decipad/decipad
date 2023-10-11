export * from './remoteComputer';
export * from './types';

// re-export the basic types needed by the remote computer clients
export type {
  AST,
  AutocompleteName,
  ComputeRequest,
  IdentifiedError,
  SerializedType,
  SerializedTypes,
  Parseable,
  ParseableDate,
  Program,
  ProgramBlock,
  Unit,
} from '@decipad/computer';

// export utils

export {
  Result,
  areUnitsConvertible,
  cleanDate,
  convertBetweenUnits,
  convertToMultiplierUnit,
  getExprRef,
  identifierRegExpGlobal,
  isColumn,
  isExpression,
  isTable,
  isTableResult,
  materializeResult,
  memoizedColumnResultGenerator,
  parseBlock,
  parseExpressionOrThrow,
  parseStatement,
  parseSimpleValue,
  parseSimpleValueUnit,
  safeNumberForPrecision,
  simpleValueToString,
  STATEMENT_SEP_TOKEN_TYPE,
  tokenize,
} from '@decipad/computer';
