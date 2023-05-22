import { getDefined } from '@decipad/utils';
import { AST } from '..';
import { RuntimeError } from '../interpreter';
import { isColumnLike } from '../value';
import { buildType as t, Type, InferError } from '../type';
import { getIdentifierString } from '../utils';

export const getIndexName = (type: Type) =>
  type.indexedBy ?? type.indexName ?? null;

export const inferVariable = async (
  node: AST.Node,
  varName: RefLike,
  expectedDim?: string | null
) => {
  const scope = getDefined(node.scope);
  const variable = scope.get(refName(varName))?.inferredType;

  if (!variable) {
    return t.impossible(InferError.missingVariable(refName(varName)));
  } else if (expectedDim && getIndexName(variable) !== expectedDim) {
    const expectedTable = expectedDim
      ? scope.get(expectedDim)?.inferredType
      : undefined;
    return t.impossible(
      InferError.expectedTableAndAssociatedColumn(expectedTable, variable)
    );
  } else {
    return variable.isColumn();
  }
};

export const evaluateVariable = (node: AST.Node, varName: RefLike) => {
  const scope = getDefined(node.scope);
  const variable = scope.get(refName(varName))?.value;

  if (!variable) {
    throw new RuntimeError(InferError.missingVariable(refName(varName)));
  } else if (!isColumnLike(variable)) {
    throw new RuntimeError('Expected column');
  } else {
    return variable;
  }
};

type RefLike = AST.Ref | AST.Def | string;
const refName = (refLike: RefLike) => {
  if (typeof refLike === 'string') {
    return refLike;
  } else {
    return getIdentifierString(refLike);
  }
};
