export const evaluateForce = async (
  realm: Realm,
  node: AST.Force
): Promise<Value.LogicGoal> => {
  const newConstraint = await evaluateASTNodeLogic(realm, node.args[0]);
};
