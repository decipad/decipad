import { PlatePlugin } from '@udecode/plate';
import { Element } from '@decipad/editor-types';
import { AST } from '@decipad/language';

type PluginFactory = () => PlatePlugin;

interface NameAndExpression {
  name: string;
  expression: AST.Expression;
}

interface InteractiveLanguageElementBase {
  pluginFactory: PluginFactory;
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
    getUnparsedBlockFromElement: (element: Element) => string | null;
  };

export type InteractiveLanguageElement =
  | NameAndExpressionInteractiveLanguageElement
  | UnparsedBlockInteractiveLanguageElement;
