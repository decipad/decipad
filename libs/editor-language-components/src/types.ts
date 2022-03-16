import { PlatePlugin } from '@udecode/plate';
import { InteractiveElement } from '@decipad/editor-types';
import { AST } from '@decipad/language';
import { string } from 'libs/language/src/type/build';

type PluginFactory = () => PlatePlugin;

interface NameAndExpression {
  name: string;
  expression: AST.Expression;
}

export interface InteractiveLanguageElement {
  pluginFactory: PluginFactory;
  type: string;
  getNameAndExpressionFromElement: (
    element: InteractiveElement
  ) => NameAndExpression | null;
}
