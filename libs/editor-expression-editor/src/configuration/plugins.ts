import {
  createPlugins,
  ELEMENT_CODE_LINE,
  ELEMENT_CODE_SYNTAX,
} from '@udecode/plate';
import {
  createNormalizeCodeLinePlugin,
  createCodeLinePlugin,
} from '../plugins';
import { EditableExpression, CodeSyntax } from '../components';

const pluginList = [createCodeLinePlugin(), createNormalizeCodeLinePlugin()];

const components = {
  [ELEMENT_CODE_LINE]: EditableExpression,
  [ELEMENT_CODE_SYNTAX]: CodeSyntax,
};

export const plugins = createPlugins(pluginList, { components });
