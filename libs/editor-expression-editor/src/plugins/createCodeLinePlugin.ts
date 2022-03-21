import { ELEMENT_CODE_LINE, ELEMENT_CODE_SYNTAX } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { CodeSyntax, EditableExpression } from '../components';
import { decorateCodeLine } from './decorateCodeLine';

export const createCodeLinePlugin = createPluginFactory({
  key: ELEMENT_CODE_LINE,
  isElement: true,
  component: EditableExpression,
  plugins: [
    {
      key: ELEMENT_CODE_SYNTAX,
      isLeaf: true,
      decorate: decorateCodeLine,
      component: CodeSyntax,
    },
  ],
});
