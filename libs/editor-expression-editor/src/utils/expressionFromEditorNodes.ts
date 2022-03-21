import { AST, Computer } from '@decipad/language';
import { Node } from 'slate';

export const expressionFromEditorNodes = (
  computer: Computer,
  nodes: Node[]
): AST.Expression | undefined => {
  const text = Node.string(nodes[0]);
  const parseResult = computer.parseStatement(text);
  if (parseResult.args.length !== 1) {
    return undefined;
  }
  const result = parseResult.args[0];
  if (computer.isExpression(result)) {
    return result;
  }
  return undefined;
};
