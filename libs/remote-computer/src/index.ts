export * from './types';
export * from './remoteComputer';
export * from './isRemoteComputer';

// re-export the basic types needed by the remote computer clients
// eslint-disable-next-line no-restricted-imports
export type {
  AutocompleteName,
  BlockDependents,
  BracketError,
  ColumnDesc,
  ComputeRequest,
  DimensionExplanation,
  IdentifiedError,
  IdentifiedResult,
  NotebookResults,
  Parseable,
  ParseableDate,
  Program,
  ProgramBlock,
  SimpleValueAST,
} from '@decipad/computer';

// export utils

// eslint-disable-next-line no-restricted-imports
export {
  astNode,
  captureException,
  createProgramFromMultipleStatements,
  decilang,
  defaultComputerResults,
  getExprRef,
  getResultGenerator,
  getUsedIdentifiers,
  hasBracketError,
  identifierRegExpGlobal,
  isBracketError,
  isColumn,
  isExpression,
  isExprRef,
  isTable,
  isTableColumn,
  isTableResult,
  isSyntaxError,
  identifiedErrorToMessage,
  materializeResult,
  materializeColumnDesc,
  memoizedColumnResultGenerator,
  parseBlock,
  parseExpressionOrThrow,
  parseNumberWithUnit,
  parseExpression,
  parseStatement,
  parseSimpleValue,
  parseSimpleValueUnit,
  prettyPrintAST,
  runCode,
  safeNumberForPrecision,
  selectErrorFromResult,
  serializeResult,
  setErrorReporter,
  simpleValueToString,
  statementToIdentifiedBlock,
  STATEMENT_SEP_TOKEN_TYPE,
  tokenize,
  unnestTableRows,
} from '@decipad/computer';

export { getConstantByName, type Constant } from '@decipad/language-builtins';

export {
  AST,
  Time,
  Unit,
  areUnitsConvertible,
  buildType,
  convertBetweenUnits,
  currencyUnits,
  deserializeType,
  getUnitByName,
  InferError,
  materializeOneResult,
  serializeType,
  Result,
  Unknown,
  Value,
  type UnitOfMeasure,
  type SerializedType,
  type SerializedTypeKind,
  type SerializedTypes,
} from '@decipad/language-types';

export {
  getBuiltinsForAutocomplete,
  tokenRules,
  runBlock,
  inferBlock,
  Realm,
  makeContext,
  type SimpleValue,
  type Token,
  type Parser,
} from '@decipad/language';
