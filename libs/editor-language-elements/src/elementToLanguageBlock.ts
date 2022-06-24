import { MyEditor, MyElement, MyNode } from '@decipad/editor-types';
import { AST, ProgramBlock } from '@decipad/computer';
import { astNode } from '@decipad/editor-utils';
import { interactiveElementsByElementType } from './interactiveElements';

const getAssignmentBlock = (
  id: string,
  name: string,
  value: AST.Expression
): AST.Block => {
  return {
    type: 'block',
    id,
    args: [
      astNode('assign', undefined, astNode('def', undefined, name), value),
    ],
  };
};

const mapChildAsElement = (editor: MyEditor) => (e: MyNode) =>
  elementToLanguageBlock(editor, e as MyElement);

export const elementToLanguageBlock = (
  editor: MyEditor,
  element: MyElement
): ProgramBlock[] | null => {
  const interactiveElement = interactiveElementsByElementType[element.type];
  if (!interactiveElement) {
    return null;
  }

  if (interactiveElement.isStructural) {
    return element.children
      .map(mapChildAsElement(editor))
      .filter(Boolean)
      .flat() as ProgramBlock[];
  }

  if (interactiveElement.resultsInExpression) {
    const exp = interactiveElement.getExpressionFromElement(editor, element);
    if (!exp) {
      return null;
    }
    return [
      {
        type: 'parsed-block',
        id: element.id,
        block: {
          type: 'block',
          id: element.id,
          args: [exp],
        },
      },
    ];
  }

  // blocks that return (name, element) pairs:
  if (interactiveElement.resultsInNameAndExpression) {
    const nameAndExpression =
      interactiveElement.getNameAndExpressionFromElement(editor, element);
    if (!nameAndExpression) {
      return null;
    }
    const { name, expression } = nameAndExpression;
    return [
      {
        type: 'parsed-block',
        id: element.id,
        block: getAssignmentBlock(element.id, name, expression),
      },
    ];
  }

  // blocks that return unparsed code:
  if (interactiveElement.resultsInUnparsedBlock) {
    const unparsedBlock = interactiveElement.getUnparsedBlockFromElement(
      editor,
      element
    );
    if (!unparsedBlock) {
      return null;
    }
    return [unparsedBlock];
  }

  return null;
};
