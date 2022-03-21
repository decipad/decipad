import { Element } from '@decipad/editor-types';
import { AST, UnparsedBlock } from '@decipad/language';

interface NameAndExpression {
  name: string;
  expression: AST.Expression;
}

interface InteractiveLanguageElementBase {
  type: string;
}

type NameAndExpressionInteractiveLanguageElement =
  InteractiveLanguageElementBase & {
    resultsInNameAndExpression: true;
    resultsInUnparsedBlock?: false;
    getNameAndExpressionFromElement: (
      element: Element
    ) => NameAndExpression | null;
  };

type UnparsedBlockInteractiveLanguageElement =
  InteractiveLanguageElementBase & {
    resultsInNameAndExpression?: false;
    resultsInUnparsedBlock: true;
    getUnparsedBlocksFromElement: (element: Element) => UnparsedBlock[];
  };

export type InteractiveLanguageElement =
  | NameAndExpressionInteractiveLanguageElement
  | UnparsedBlockInteractiveLanguageElement;
