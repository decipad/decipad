import { AST } from '..';

/** If the typecheck failed, we don't execute */
export const shouldEvaluate = (assign: AST.ColDef) => {
  const type = assign.inferredType;
  return type != null && type.errorCause == null;
};
