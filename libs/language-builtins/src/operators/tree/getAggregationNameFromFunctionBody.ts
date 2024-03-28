// eslint-disable-next-line no-restricted-imports
import { AST } from '@decipad/language-types';
import { BuiltinContextUtils } from '../../types';

const getBlockFunctionCallFunctionName = (
  body?: AST.Block
): string | undefined => {
  if (!body) {
    return;
  }
  const firstStatement = body.args[0];
  if (firstStatement.type !== 'function-call') {
    return;
  }
  return firstStatement.args[0].args[0];
};

export const getAggregationNameFromFunctionBody = (
  ctx: BuiltinContextUtils,
  body?: AST.Block
): string | undefined => {
  const customFunctionName = getBlockFunctionCallFunctionName(body);
  if (!customFunctionName) {
    if (!body) {
      console.log('NO CUSTOM FUNCTION NAME');
    }

    return undefined;
  }
  const customFunctionType =
    ctx.retrieveVariableTypeByGlobalVariableName(customFunctionName);
  const customFnBody = customFunctionType?.functionBody;
  console.log('customFnBody', customFnBody);
  if (!customFnBody) {
    return undefined;
  }
  return getBlockFunctionCallFunctionName(customFnBody);
};
