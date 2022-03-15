import { PlatePlugin } from '@udecode/plate';
import { Element } from '@decipad/editor-types';
import { AST } from '@decipad/language';
import { string } from 'libs/language/src/type/build';

type PluginFactory = () => PlatePlugin;

interface NameAndExpression {
  name: string;
  expression: AST.Expression;
}

export interface InteractiveLanguageElement<TE extends Element> {
  pluginFactory: PluginFactory;
  getNameAndExpressionFromElement: (element: TE) => NameAndExpression | null;
}
