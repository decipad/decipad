import {
  AST,
  evaluateStatement,
  inferStatement,
  RuntimeError,
  serializeResult,
  validateResult,
  buildType as t,
  Value,
  deserializeType,
} from '@decipad/language';
import { getDefined } from '@decipad/utils';
import { ComputationRealm } from '../computer/ComputationRealm';
import { getPillName, shouldExposeAsPill } from '../pills';
import { captureException } from '../reporting';
import { InBlockResult, ValueLocation } from '../types';
import { getAllBlockLocations, getStatement } from '../utils';
import { getVisibleVariables } from './getVisibleVariables';

/**
 * - Skip cached stuff
 * - Infer this statement
 * - Evaluate the statement if it's not a type error
 */
const computeStatement = async (
  program: AST.Block[],
  location: ValueLocation,
  realm: ComputationRealm
): Promise<[InBlockResult, Value | undefined]> => {
  const result = realm.getFromCache(location);
  let value: Value | undefined;

  if (result) {
    return [getDefined(result.result), result.value];
  }

  const [blockId, statementIndex] = location;
  const statement = getStatement(program, location);
  const valueType = await inferStatement(
    realm.inferContext,
    statement,
    undefined
  );

  if (!(valueType.errorCause != null && !valueType.functionness)) {
    value = await evaluateStatement(realm.interpreterRealm, statement);
  }

  if (value) {
    validateResult(valueType, value.getData());
  }

  const newResult = {
    result: {
      blockId,
      statementIndex,
      ...serializeResult(valueType, value?.getData()),
      visibleVariables: getVisibleVariables(
        program,
        location[0],
        realm.inferContext
      ),
    },
    value,
  };

  realm.addToCache(location, newResult);
  return [newResult.result, value];
};

export const resultFromError = (
  error: Error,
  location: ValueLocation
): InBlockResult => {
  const [blockId, statementIndex] = location;

  // Not a user-facing error, so let's hide internal details
  const message = error.message.replace(
    /^panic: (.+)$/,
    'Internal Error: $1. Please contact support'
  );

  if (!(error instanceof RuntimeError)) {
    captureException(error);
  }

  return {
    blockId,
    statementIndex,
    ...serializeResult(t.impossible(message), null),
    visibleVariables: {
      global: new Set(),
      local: new Set(),
    },
  };
};

export const computeProgram = async (
  program: AST.Block[],
  realm: ComputationRealm
): Promise<InBlockResult[]> => {
  const results: InBlockResult[] = [];

  for (const location of getAllBlockLocations(program)) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const [result, value] = await computeStatement(program, location, realm);
      realm.inferContext.previousStatement = result.type;
      realm.interpreterRealm.previousStatementValue = value;

      if (value && shouldExposeAsPill(result)) {
        const pill = getPillName(location[0]);
        realm.inferContext.stack.set(pill, deserializeType(result.type));
        realm.interpreterRealm.stack.set(pill, value);
      }

      results.push(result);
    } catch (err) {
      realm.inferContext.previousStatement = undefined;
      realm.interpreterRealm.previousStatementValue = undefined;

      results.push(resultFromError(err as Error, location));
    }
  }

  return results;
};
