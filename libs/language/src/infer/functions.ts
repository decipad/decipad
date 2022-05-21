import pSeries from 'p-series';
import { inferExpression, inferStatement } from '.';
import { AST } from '..';
import { callBuiltinFunctor } from '../builtins';
import { getOperatorByName } from '../builtins/operators';
import { build as t, InferError, Type } from '../type';
import {
  getDefined,
  getIdentifierString,
  getOfType,
  walkAst,
  zip,
} from '../utils';
import { Context } from './context';

/** Check that the function doesn't call any non-existing function */
function validateCallsInFuncDef(ctx: Context, funcDef: AST.FunctionDefinition) {
  let foundError: Type | undefined;

  const ownName = getIdentifierString(funcDef.args[0]);
  const body = funcDef.args[2];

  walkAst(body, (node) => {
    if (foundError) return;

    if (node.type === 'function-call') {
      const fName = getIdentifierString(node.args[0]);

      if (fName === ownName) {
        // Unwanted recursion is handled during calls.
        return;
      }

      const functionExists =
        ctx.functionDefinitions.has(fName) || getOperatorByName(fName) != null;

      if (!functionExists) {
        foundError = t.impossible(InferError.missingFormula(fName));
      }
    }
  });

  return foundError ?? t.functionPlaceholder();
}

export function inferFunctionDefinition(
  ctx: Context,
  statement: AST.FunctionDefinition
): Type | PromiseLike<Type> {
  const fName = getIdentifierString(statement.args[0]);

  const funcType = validateCallsInFuncDef(ctx, statement);

  if (!funcType.errorCause) {
    ctx.functionDefinitions.set(fName, statement);
  }

  return funcType;
}

export const inferFunction = async (
  ctx: Context,
  func: AST.FunctionDefinition,
  givenArguments: Type[]
): Promise<Type> => {
  return ctx.stack.withPushCall(async () => {
    const [fName, fArgs, fBody] = func.args;

    if (givenArguments.length !== fArgs.args.length) {
      const error = InferError.expectedArgCount(
        getIdentifierString(fName),
        fArgs.args.length,
        givenArguments.length
      );

      return t.impossible(error);
    }

    for (const [argDef, arg] of zip(fArgs.args, givenArguments)) {
      ctx.stack.set(getIdentifierString(argDef), arg);
    }

    let returned;
    for (const statement of fBody.args) {
      // eslint-disable-next-line no-await-in-loop
      returned = await inferStatement(ctx, statement);
    }

    return getDefined(returned, 'panic: function did not return');
  });
};

/** set while calling a function to avoid infinite recursion */
const isCurrentlyCallingFunctions = new Set<string>();

export async function inferFunctionCall(ctx: Context, expr: AST.FunctionCall) {
  const fName = getIdentifierString(expr.args[0]);
  const fArgs = getOfType('argument-list', expr.args[1]).args;
  const givenArguments: Type[] = await pSeries(
    fArgs.map((arg) => () => inferExpression(ctx, arg))
  );

  if (fName === 'previous') {
    return givenArguments[0];
  }

  const functionDefinition = ctx.functionDefinitions.get(fName);

  if (functionDefinition != null) {
    if (isCurrentlyCallingFunctions.has(fName)) {
      return t.impossible(InferError.formulaCannotCallItself(fName));
    }
    try {
      isCurrentlyCallingFunctions.add(fName);
      return await inferFunction(ctx, functionDefinition, givenArguments);
    } finally {
      isCurrentlyCallingFunctions.delete(fName);
    }
  } else {
    return callBuiltinFunctor(ctx, fName, givenArguments, fArgs);
  }
}
