import { isText, Node } from '@decipad/editor-types';
import { utils } from '@decipad/editor-config';
import { AST } from '@decipad/language';

export function getAssignmentBlock(
  id: string,
  name: string,
  value: AST.Expression
): AST.Block {
  return {
    type: 'block',
    id,
    args: [utils.astNode('assign', utils.astNode('def', name), value)],
  };
}

export function getRefBlock(id: string, name: string): AST.Block {
  return {
    type: 'block',
    id,
    args: [utils.astNode('ref', name)],
  };
}

export function getCodeFromBlock(block: Node): string {
  if (isText(block)) {
    return block.text;
  }
  return (block.children || []).map(getCodeFromBlock).join('\n');
}
