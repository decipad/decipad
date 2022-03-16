import { utils } from '@decipad/editor-bits';
import { Element } from '@decipad/editor-types';
import { AST, ProgramBlock } from '@decipad/language';
import { interactiveElementsByElementType } from './interactiveElements';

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

export const elementToLanguageBlock = (
  element: Element
): ProgramBlock | null => {
  const interactiveElement = interactiveElementsByElementType[element.type];
  if (!interactiveElement) {
    return null;
  }

  // blocks that return (name, element) pairs:
  if (interactiveElement.resultsInNameAndExpression) {
    const nameAndExpression =
      interactiveElement.getNameAndExpressionFromElement(element);
    if (!nameAndExpression) {
      return null;
    }
    const { name, expression } = nameAndExpression;
    return {
      type: 'parsed-block',
      id: element.id,
      block: getAssignmentBlock(element.id, name, expression),
    };
  }

  // blocks that return unparsed code:
  if (interactiveElement.resultsInUnparsedBlock) {
    const source = interactiveElement.getUnparsedBlockFromElement(element);
    if (source != null) {
      return {
        type: 'unparsed-block',
        id: element.id,
        source,
      };
    }
  }

  return null;
};
